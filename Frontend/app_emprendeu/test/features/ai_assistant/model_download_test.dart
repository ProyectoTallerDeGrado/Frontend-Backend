import 'dart:convert';
import 'dart:io';

import 'package:app_emprendeu/features/ai_assistant/data/datasources/model_download.dart';
import 'package:crypto/crypto.dart';
import 'package:flutter_edge_ai/flutter_edge_ai.dart' show CancelToken;
import 'package:flutter_test/flutter_test.dart';

void main() {
  late Directory directory;
  late HttpServer server;
  final bytes = utf8.encode('Modelo sintético para comprobar la descarga.');
  final digest = sha256.convert(bytes).toString();

  Future<File> download({String? hash}) =>
      ModelDownload(() async => directory).fetch(
        url: 'http://127.0.0.1:${server.port}/model.litertlm',
        bytes: bytes.length,
        digest: hash ?? digest,
        token: CancelToken(),
        progress: (_) {},
      );

  setUp(() async {
    directory = await Directory.systemTemp.createTemp('coach-download-');
    server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
  });

  tearDown(() async {
    await server.close(force: true);
    await directory.delete(recursive: true);
  });

  test(
    'conserva una descarga corta y reanuda un proceso nuevo desde ese byte',
    () async {
      final ranges = <String?>[];
      const interruptedAt = 13;
      server.listen((request) async {
        final range = request.headers.value(HttpHeaders.rangeHeader);
        ranges.add(range);
        if (range == null) {
          request.response.add(bytes.take(interruptedAt).toList());
        } else {
          request.response.statusCode = 206;
          request.response.headers.set(
            HttpHeaders.contentRangeHeader,
            'bytes $interruptedAt-${bytes.length - 1}/${bytes.length}',
          );
          request.response.add(bytes.skip(interruptedAt).toList());
        }
        await request.response.close();
      });

      await expectLater(download(), throwsA(isA<SocketException>()));
      final file = await download();
      expect(await file.readAsBytes(), bytes);
      expect(ranges, [null, 'bytes=$interruptedAt-']);
    },
  );

  test(
    'no entrega el archivo cuando falla la verificación del SHA-256',
    () async {
      server.listen((request) async {
        request.response.add(bytes);
        await request.response.close();
      });
      final wrong = '0' * 64;
      await expectLater(download(hash: wrong), throwsFormatException);
      expect(
        await Directory('${directory.path}/$wrong').list().toList(),
        isEmpty,
      );
    },
  );
}
