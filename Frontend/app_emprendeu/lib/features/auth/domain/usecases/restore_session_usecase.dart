import '../../../../core/error/failure.dart';
import '../../../../core/error/result.dart';
import '../entities/auth_session.dart';
import '../repositories/auth_repository.dart';

/// Recupera la sesión guardada al abrir la app. `Ok(null)` = no hay sesión.
class RestoreSessionUseCase {
  const RestoreSessionUseCase(this._repository);

  final AuthRepository _repository;

  Future<Result<AuthSession?>> call({bool hasNetwork = true}) async {
    final token = await _repository.readToken();
    if (token == null) return const Result.ok(null);
    if (!hasNetwork) return Ok(await _repository.readCachedSession(token));

    final result = await _repository.fetchCurrentUser(token);
    switch (result) {
      case Ok(:final value):
        if (!value.isEntrepreneur) {
          await _repository.clearToken();
          return const Result.ok(null);
        }
        final session = AuthSession(accessToken: token, user: value);
        await _repository.saveSession(session);
        return Ok(session);
      case Err(:final failure):
        // Token vencido o cuenta deshabilitada: se descarta. Un fallo de red
        // permite abrir la sesión de este dispositivo mientras siga vigente.
        if (failure is UnauthorizedFailure ||
            failure is AccountDisabledFailure) {
          await _repository.clearToken();
          return const Result.ok(null);
        }
        if (failure is NetworkFailure) {
          final cached = await _repository.readCachedSession(token);
          if (cached != null) return Ok(cached);
        }
        return Result.err(failure);
    }
  }
}
