import 'dart:async';
import 'dart:io' show Platform;

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../../domain/entities/app_notification.dart';
import '../../domain/repositories/push_messaging.dart';

/// [PushMessaging] con Firebase Cloud Messaging.
///
/// Firebase se configura con `android/app/google-services.json` (y
/// `ios/Runner/GoogleService-Info.plist`). Sin ese archivo `Firebase.initializeApp`
/// falla, [start] devuelve `false` y la app sigue sin push.
///
/// En Android, las notificaciones en segundo plano con avatar de Foki a la izquierda
/// las dibuja `FokiMessagingService` (Kotlin) y al tocarlas notifican la ruta por
/// el canal `emprendeu/foki_push`.
///
/// Usa el token de registro clásico (`getToken`/`onTokenRefresh`/`deleteToken`),
/// que `firebase_messaging` 17 marca como obsoleto en favor de `register()` y el
/// Installation ID. El backend envía con la API HTTP v1 al campo `token`, que es
/// el contrato documentado para ese token; por eso se mantiene aquí.
class FirebasePushMessaging implements PushMessaging {
  static const _fokiPushChannel = MethodChannel('emprendeu/foki_push');

  bool? _ready;
  bool _channelBound = false;
  final _opened = StreamController<PushNotice>.broadcast();

  static PushNotice _notice(RemoteMessage m) => PushNotice(
    title: m.notification?.title ?? m.data['titulo'] as String?,
    body: m.notification?.body ?? m.data['cuerpo'] as String?,
    route: m.data['ruta'] as String?,
    kind: m.data['tipo'] as String?,
    mood: m.data['mood'] as String?,
  );

  @override
  String get platform => Platform.isIOS ? 'ios' : 'android';

  @override
  bool get supportsAvatar => !kIsWeb && Platform.isAndroid;

  void _bindNativeChannel() {
    if (_channelBound) return;
    _channelBound = true;
    FirebaseMessaging.onMessageOpenedApp.listen((m) => _opened.add(_notice(m)));
    if (!kIsWeb && Platform.isAndroid) {
      _fokiPushChannel.setMethodCallHandler((call) async {
        if (call.method == 'onRouteOpened' && call.arguments is String) {
          _opened.add(PushNotice(route: call.arguments as String));
        }
      });
    }
  }

  @override
  Future<bool> start() async {
    if (_ready != null) return _ready!;
    if (kIsWeb || !(Platform.isAndroid || Platform.isIOS)) {
      return _ready = false;
    }
    try {
      if (Firebase.apps.isEmpty) await Firebase.initializeApp();
      final settings = await FirebaseMessaging.instance.requestPermission();
      _ready =
          settings.authorizationStatus == AuthorizationStatus.authorized ||
          settings.authorizationStatus == AuthorizationStatus.provisional;
      if (_ready == true) _bindNativeChannel();
    } catch (e) {
      debugPrint('Push desactivado (Firebase sin configurar): $e');
      _ready = false;
    }
    return _ready!;
  }

  @override
  Future<String?> token() async {
    if (_ready != true) return null;
    try {
      // ignore: deprecated_member_use
      final token = await FirebaseMessaging.instance.getToken();
      // Solo en depuración: sirve para «Send test message» en la consola de Firebase.
      if (kDebugMode) debugPrint('FCM TOKEN: $token');
      return token;
    } catch (e) {
      debugPrint('No se obtuvo el token FCM: $e');
      return null;
    }
  }

  @override
  Stream<String> get onTokenRefresh => _ready == true
      // ignore: deprecated_member_use
      ? FirebaseMessaging.instance.onTokenRefresh
      : const Stream.empty();

  @override
  Stream<PushNotice> get onForeground => _ready == true
      ? FirebaseMessaging.onMessage.map(_notice)
      : const Stream.empty();

  @override
  Stream<PushNotice> get onOpened =>
      _ready == true ? _opened.stream : const Stream.empty();

  @override
  Future<PushNotice?> initialNotice() async {
    if (_ready != true) return null;
    final message = await FirebaseMessaging.instance.getInitialMessage();
    if (message != null) return _notice(message);
    if (!kIsWeb && Platform.isAndroid) {
      try {
        final route = await _fokiPushChannel.invokeMethod<String>(
          'getInitialRoute',
        );
        if (route != null && route.isNotEmpty) {
          return PushNotice(route: route);
        }
      } catch (e) {
        debugPrint('No se leyó la ruta inicial de Foki: $e');
      }
    }
    return null;
  }

  @override
  Future<void> deleteToken() async {
    if (_ready != true) return;
    try {
      // ignore: deprecated_member_use
      await FirebaseMessaging.instance.deleteToken();
    } catch (e) {
      debugPrint('No se pudo borrar el token FCM: $e');
    }
  }
}
