import 'dart:convert';

import 'package:app_emprendeu/core/storage/local_data_cleaner.dart';
import 'package:app_emprendeu/core/storage/token_storage.dart';
import 'package:app_emprendeu/features/auth/data/datasources/auth_local_data_source.dart';
import 'package:app_emprendeu/features/auth/domain/entities/auth_session.dart';
import 'package:app_emprendeu/features/auth/domain/entities/auth_user.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';

import '../../../support/fakes.dart';

void main() {
  final reference = DateTime.utc(2026, 11, 30);
  late DateTime clock;
  late TokenStorage tokens;
  late InMemoryKeyValueStore userData;

  AuthLocalDataSource open() => AuthLocalDataSource(
    tokens,
    cleaner: LocalDataCleaner(userData),
    clock: () => clock,
  );

  AuthSession session(int id) {
    final payload = base64Url.encode(
      utf8.encode(
        jsonEncode({
          'sub': '$id',
          'exp':
              reference.add(const Duration(hours: 1)).millisecondsSinceEpoch ~/
              1000,
        }),
      ),
    );
    return AuthSession(
      accessToken: 'test.$payload.signature',
      user: AuthUser(
        id: id,
        nombre: 'Ana',
        apellido: 'Prueba',
        email: 'ana@example.com',
        rol: 'emprendedor',
      ),
    );
  }

  setUp(() {
    FlutterSecureStorage.setMockInitialValues({});
    tokens = SecureTokenStorage();
    userData = InMemoryKeyValueStore();
    clock = reference;
  });

  test(
    'reabre con el perfil protegido y rechaza otro token o uno vencido',
    () async {
      final initial = session(1);
      await open().saveSession(initial);
      final cached = await open().readCachedSession(initial.accessToken);
      expect(cached?.user.id, 1);
      expect(cached?.offline, isTrue);
      expect(await open().readCachedSession(session(2).accessToken), isNull);
      clock = reference.add(const Duration(hours: 1));
      expect(await open().readCachedSession(initial.accessToken), isNull);
    },
  );

  test(
    'cambiar de cuenta elimina los datos locales del usuario anterior',
    () async {
      await open().saveSession(session(1));
      await userData.write(
        'user.coach.local_conversation',
        'conversación anterior',
      );
      await open().clearToken();
      await open().saveSession(session(2));
      expect(await userData.read('user.coach.local_conversation'), isNull);
      expect(
        (await open().readCachedSession(session(2).accessToken))?.user.id,
        2,
      );
    },
  );
}
