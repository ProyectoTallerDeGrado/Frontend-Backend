import 'dart:async';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart' as http;
import 'package:flutter_edge_ai/flutter_edge_ai.dart' show CancelToken;

/// Descarga binaria sin el límite por tarea de WorkManager. Conserva el
/// parcial en disco y solo entrega al instalador un archivo verificado.
class ModelDownload {
  ModelDownload(this._directory);

  final Future<Directory> Function() _directory;
  static final _digestPattern = RegExp(r'^[a-f0-9]{64}$');
  static final _filenamePattern = RegExp(r'^[a-zA-Z0-9][a-zA-Z0-9_.-]+$');

  Future<File> fetch({
    required String url,
    required int bytes,
    required String digest,
    required CancelToken token,
    required void Function(double percent) progress,
  }) async {
    final uri = Uri.parse(url);
    final filename = uri.pathSegments.last;
    if (bytes <= 0 ||
        !_digestPattern.hasMatch(digest) ||
        !_filenamePattern.hasMatch(filename)) {
      throw const FormatException('Configuración del modelo inválida.');
    }
    final root = await _directory();
    final stage = await Directory('${root.path}/$digest')
        .create(recursive: true);
    final complete = File('${stage.path}/$filename');
    final partial = File('${complete.path}.part');
    final client = http.Dio(
      http.BaseOptions(
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 30),
      ),
    );
    final requestToken = http.CancelToken();
    unawaited(token.whenCancelled.then((_) => requestToken.cancel()));

    try {
      token.throwIfCancelled();
      // Un cierre tras verificar y antes de instalar puede dejar este archivo.
      if (await complete.exists()) {
        if (await _valid(complete, bytes, digest)) return complete;
        await complete.delete();
      }
      var offset = await partial.exists() ? await partial.length() : 0;
      if (offset > bytes) {
        await partial.delete();
        offset = 0;
      }
      if (offset < bytes) {
        await _receive(
          client,
          uri,
          partial,
          offset,
          bytes,
          requestToken,
          progress,
        );
      }
      token.throwIfCancelled();
      if (!await _valid(partial, bytes, digest)) {
        await partial.delete();
        throw const FormatException('El SHA-256 del modelo no coincide.');
      }
      token.throwIfCancelled();
      return await partial.rename(complete.path);
    } on http.DioException {
      token.throwIfCancelled();
      rethrow;
    } finally {
      client.close(force: true);
    }
  }

  Future<void> _receive(
    http.Dio client,
    Uri uri,
    File partial,
    int offset,
    int bytes,
    http.CancelToken token,
    void Function(double) progress,
  ) async {
    final response = await client.getUri<http.ResponseBody>(
      uri,
      cancelToken: token,
      options: http.Options(
        responseType: http.ResponseType.stream,
        headers: {
          'Accept-Encoding': 'identity',
          if (offset > 0) 'Range': 'bytes=$offset-',
        },
      ),
    );
    if (response.statusCode == 206) {
      final range = response.headers.value('content-range');
      if (range != 'bytes $offset-${bytes - 1}/$bytes') {
        throw const FormatException(
          'El rango de descarga del modelo es inválido.',
        );
      }
    } else if (response.statusCode == 200) {
      // Un servidor que ignora Range devuelve el archivo desde cero.
      offset = 0;
    } else {
      throw const FormatException('Respuesta de descarga del modelo inválida.');
    }
    final file = await partial.open(
      mode: offset == 0 ? FileMode.write : FileMode.append,
    );
    try {
      progress(100 * offset / bytes);
      await for (final chunk in response.data!.stream) {
        if (token.isCancelled) throw token.cancelError!;
        offset += chunk.length;
        if (offset > bytes) {
          throw const FormatException('La descarga excede el tamaño esperado.');
        }
        await file.writeFrom(chunk);
        progress(100 * offset / bytes);
      }
    } finally {
      await file.close();
    }
    if (offset != bytes) {
      throw const SocketException('Descarga del modelo incompleta.');
    }
  }

  Future<bool> _valid(File file, int bytes, String digest) async =>
      await file.length() == bytes &&
      (await sha256.bind(file.openRead()).first).toString() == digest;

  Future<void> clear() async {
    final root = await _directory();
    if (await root.exists()) await root.delete(recursive: true);
  }
}
