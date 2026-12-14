import 'package:app_emprendeu/core/error/failure.dart';
import 'package:app_emprendeu/core/error/result.dart';
import 'package:app_emprendeu/features/auth/domain/entities/auth_session.dart';
import 'package:app_emprendeu/features/auth/domain/entities/auth_user.dart';
import 'package:app_emprendeu/features/auth/domain/repositories/auth_repository.dart';

/// Ya vio el tutorial: si no, el recorrido arrancaría solo y taparía las pantallas bajo prueba.
final entrepreneur = AuthUser(
  id: 7,
  nombre: 'Camila',
  apellido: 'Justiniano',
  email: 'camila@correo.com',
  rol: 'emprendedor',
  tutorialCompletadoAt: DateTime.utc(2026),
);

const staffUser = AuthUser(
  id: 1,
  nombre: 'Jhonny',
  apellido: 'Roca',
  email: 'jroca@uagrm.edu.bo',
  rol: 'administrador',
);

/// Repositorio en memoria para pruebas: configurable y sin red.
class FakeAuthRepository implements AuthRepository {
  FakeAuthRepository({
    this.loginResult,
    this.registerResult = const Result.ok(null),
    this.meResult,
    this.token,
    this.changePasswordResult,
  });

  Result<AuthSession>? loginResult;
  Result<void> registerResult;
  Result<AuthUser>? meResult;
  String? token;
  Result<AuthSession>? changePasswordResult;
  Result<void> resetRequestResult = const Result.ok(null);
  Result<void> resetResult = const Result.ok(null);

  int resetRequestCalls = 0;
  int resetCalls = 0;
  String? lastResetEmail;
  String? lastResetCode;
  String? lastResetPassword;

  int loginCalls = 0;
  int registerCalls = 0;
  int changePasswordCalls = 0;
  String? lastCurrentPassword;
  String? lastNewPassword;

  @override
  Future<Result<AuthSession>> login(String email, String password) async {
    loginCalls++;
    return loginResult ??
        Result.ok(AuthSession(accessToken: 'tok-123', user: entrepreneur));
  }

  @override
  Future<Result<void>> register({
    required String fullName,
    required String email,
    required String password,
  }) async {
    registerCalls++;
    return registerResult;
  }

  @override
  Future<Result<AuthSession>> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    changePasswordCalls++;
    lastCurrentPassword = currentPassword;
    lastNewPassword = newPassword;
    return changePasswordResult ??
        Result.ok(AuthSession(accessToken: 'tok-nuevo', user: entrepreneur));
  }

  @override
  Future<Result<void>> requestPasswordReset(String email) async {
    resetRequestCalls++;
    lastResetEmail = email;
    return resetRequestResult;
  }

  @override
  Future<Result<void>> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  }) async {
    resetCalls++;
    lastResetEmail = email;
    lastResetCode = code;
    lastResetPassword = newPassword;
    return resetResult;
  }

  @override
  Future<Result<AuthUser>> fetchCurrentUser(String token) async =>
      meResult ?? Result.ok(entrepreneur);

  int setTutorialCalls = 0;
  bool? lastTutorialCompleted;

  @override
  Future<Result<AuthUser>> setTutorial({required bool completed}) async {
    setTutorialCalls++;
    lastTutorialCompleted = completed;
    return Result.ok(
      AuthUser(
        id: entrepreneur.id,
        nombre: entrepreneur.nombre,
        apellido: entrepreneur.apellido,
        email: entrepreneur.email,
        rol: entrepreneur.rol,
        tutorialCompletadoAt: completed ? DateTime.utc(2026, 1, 1) : null,
      ),
    );
  }

  @override
  Future<String?> readToken() async => token;

  @override
  Future<AuthSession?> readCachedSession(String token) async => cachedSession;

  AuthSession? cachedSession;

  @override
  Future<void> saveSession(AuthSession session) async {
    token = session.accessToken;
    cachedSession = AuthSession(
      accessToken: token!,
      user: session.user,
      offline: true,
    );
  }

  @override
  Future<void> clearToken() async => token = null;
}

Failure failureOf(Result<Object?> r) => r.failureOrNull!;

/// Repositorio con una sesión ya guardada (se abre directo la app).
class FakeAuthRepositoryWithToken extends FakeAuthRepository {
  FakeAuthRepositoryWithToken() : super(token: 'tok-1');
}
