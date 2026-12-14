import 'dart:convert';

import 'package:crypto/crypto.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../../../../core/storage/local_data_cleaner.dart';
import '../../../../core/storage/token_storage.dart';
import '../../domain/entities/auth_session.dart';
import '../models/auth_user_dto.dart';

/// Persistencia local del token de acceso.
class AuthLocalDataSource {
  AuthLocalDataSource(
    this._storage, {
    this.cleaner,
    FlutterSecureStorage? secure,
    DateTime Function()? clock,
  }) : _secure = secure ?? const FlutterSecureStorage(),
       _clock = clock ?? DateTime.now;

  final TokenStorage _storage;
  final LocalDataCleaner? cleaner;
  final FlutterSecureStorage _secure;
  final DateTime Function() _clock;
  static const _profile = 'offline_auth_profile';
  static const _owner = 'offline_auth_owner';

  Future<String?> readToken() => _storage.read();

  Future<void> saveSession(AuthSession session) async {
    final user = session.user;
    final owner =
        await _secure.read(key: _owner) ??
        _claims(await _storage.read())?['sub']?.toString();
    if (owner != null && owner != user.id.toString()) {
      await cleaner?.clearUserData();
    }
    final profile = AuthUserDto(
      usuarioId: user.id,
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      rol: user.rol,
      permisos: user.permisos,
      tutorialCompletadoAt: user.tutorialCompletadoAt,
      debeCambiarClave: user.debeCambiarClave,
    );
    await _secure.write(key: _owner, value: user.id.toString());
    await _secure.write(
      key: _profile,
      value: jsonEncode({
        'token_digest': _digest(session.accessToken),
        'user': profile.toJson(),
      }),
    );
    await _storage.write(session.accessToken);
  }

  Future<AuthSession?> readCachedSession(String token) async {
    try {
      final claims = _claims(token);
      final expiry = claims?['exp'];
      if (expiry is! int || _clock().millisecondsSinceEpoch >= expiry * 1000) {
        return null;
      }
      final cached = await _secure.read(key: _profile);
      if (cached == null) return null;
      final data = jsonDecode(cached) as Map<String, dynamic>;
      // Solo acepta el token guardado junto con un perfil validado por la API.
      if (data['token_digest'] != _digest(token)) return null;
      final user = AuthUserDto.fromJson(data['user'] as Map<String, dynamic>)
          .toEntity();
      if (!user.isEntrepreneur ||
          claims?['sub']?.toString() != user.id.toString()) {
        return null;
      }
      return AuthSession(accessToken: token, user: user, offline: true);
    } on Object {
      return null;
    }
  }

  Future<void> clearToken() async {
    await _storage.clear();
    await _secure.delete(key: _profile);
  }

  static String _digest(String token) =>
      sha256.convert(utf8.encode(token)).toString();

  static Map<String, dynamic>? _claims(String? token) {
    final parts = token?.split('.');
    if (parts == null || parts.length != 3) return null;
    try {
      final payload = utf8.decode(
        base64Url.decode(base64Url.normalize(parts[1])),
      );
      return jsonDecode(payload) as Map<String, dynamic>;
    } on FormatException {
      return null;
    } on TypeError {
      return null;
    }
  }
}
