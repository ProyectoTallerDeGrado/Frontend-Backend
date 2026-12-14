import '../../../../core/error/result.dart';
import '../entities/auth_session.dart';
import '../entities/auth_user.dart';

/// Contrato de acceso a la autenticación (lo implementa la capa `data`).
abstract interface class AuthRepository {
  /// Inicia sesión en el servidor. No guarda nada.
  Future<Result<AuthSession>> login(String email, String password);

  /// Crea una cuenta de emprendedor.
  Future<Result<void>> register({
    required String fullName,
    required String email,
    required String password,
  });

  /// Cambia la contraseña. El servidor invalida los tokens anteriores y devuelve
  /// una sesión nueva; no guarda nada (lo hace el caso de uso).
  Future<Result<AuthSession>> changePassword({
    required String currentPassword,
    required String newPassword,
  });

  /// Pide un código de 6 dígitos por correo (CU01). El servidor responde igual
  /// exista o no la cuenta.
  Future<Result<void>> requestPasswordReset(String email);

  /// Cambia la contraseña con el código recibido. No inicia sesión.
  Future<Result<void>> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  });

  /// Usuario dueño del token (`GET /auth/me`).
  Future<Result<AuthUser>> fetchCurrentUser(String token);

  /// Marca el tutorial guiado como visto (`completed: true`) o lo reinicia.
  Future<Result<AuthUser>> setTutorial({required bool completed});

  Future<String?> readToken();
  Future<AuthSession?> readCachedSession(String token);
  Future<void> saveSession(AuthSession session);
  Future<void> clearToken();
}
