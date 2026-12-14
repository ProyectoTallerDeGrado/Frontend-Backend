import 'auth_user.dart';

class AuthSession {
  const AuthSession({
    required this.accessToken,
    required this.user,
    this.offline = false,
  });

  final String accessToken;
  final AuthUser user;
  final bool offline;
}
