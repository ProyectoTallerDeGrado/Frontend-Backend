/// Un aviso de la bandeja (también llega como notificación push si hay Firebase).
class AppNotification {
  const AppNotification({
    required this.id,
    required this.kind,
    required this.title,
    required this.body,
    required this.read,
    required this.createdAt,
    this.route,
  });

  final int id;

  /// `sesion_cancelada`, `compromiso_nuevo`, `capacitacion_nueva`, … (ver backend).
  final String kind;
  final String title;
  final String body;

  /// Pantalla de la app a la que lleva (p. ej. `/mentoring/session/3`).
  final String? route;
  final bool read;
  final DateTime createdAt;

  AppNotification markRead() => AppNotification(
    id: id,
    kind: kind,
    title: title,
    body: body,
    route: route,
    read: true,
    createdAt: createdAt,
  );
}

/// Una página de la bandeja.
class NotificationsPage {
  const NotificationsPage({
    required this.items,
    required this.page,
    required this.total,
  });

  final List<AppNotification> items;
  final int page;
  final int total;
}

const notificationsPageSize = 20;

/// Un push recibido en el celular (con la app abierta o al tocarlo).
class PushNotice {
  const PushNotice({this.title, this.body, this.route, this.kind, this.mood});

  final String? title;
  final String? body;
  final String? route;
  final String? kind;
  final String? mood;
}

const _validFokiMoods = <String>{
  'bienvenida',
  'feliz',
  'celebrando',
  'pensando',
  'duda',
  'esperando',
  'triste',
  'enojado',
  'descansando',
};

/// Expresión de Foki que corresponde a un tipo de notificación (`tipo`) o al `mood`
/// enviado explícitamente por FCM. Soporta anuncios manuales `anuncio:<mood>`.
String fokiMoodForKind(String? kind, {String? explicitMood}) {
  if (explicitMood != null && _validFokiMoods.contains(explicitMood)) {
    return explicitMood;
  }
  final k = kind ?? '';
  if (k.startsWith('anuncio:')) {
    final custom = k.substring('anuncio:'.length);
    if (_validFokiMoods.contains(custom)) return custom;
  }
  return switch (k) {
    'sesion_agendada' || 'sesion_registrada' => 'bienvenida',
    'sesion_realizada' => 'feliz',
    'sesion_cancelada' => 'triste',
    'recordatorio_sesion' => 'esperando',
    'compromiso_nuevo' => 'pensando',
    'recordatorio_compromiso' => 'duda',
    'compromiso_vencido' => 'triste',
    'recomendacion_nueva' => 'pensando',
    'capacitacion_nueva' => 'bienvenida',
    'capacitacion_inscrito' => 'feliz',
    'etapa_avanzada' => 'celebrando',
    'insignia_ganada' => 'feliz',
    'ausencia_leve' => 'esperando',
    'ausencia_media' => 'triste',
    'ausencia_alta' => 'enojado',
    _ => 'bienvenida',
  };
}

/// Pantallas a las que puede llevar un aviso. Una ruta fuera de esta lista se
/// ignora: el contenido del push no decide a dónde navega la app.
const _allowedRoutePrefixes = [
  '/home',
  '/journey',
  '/xp',
  '/mentoring',
  '/coach',
  '/account',
  '/training',
  '/venture',
];

/// La ruta si es una pantalla conocida de la app; si no, `null`.
String? safeRoute(String? route) {
  if (route == null || route.isEmpty || !route.startsWith('/')) return null;
  if (route.contains('..') || route.contains('://')) return null;
  final ok = _allowedRoutePrefixes.any(
    (p) => route == p || route.startsWith('$p/'),
  );
  return ok ? route : null;
}
