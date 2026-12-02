import 'package:material_ui/material_ui.dart';

import '../../../../app/theme/app_colors.dart';
import '../../domain/entities/app_notification.dart';

/// Avatar cuadrado redondeado de Foki con la expresión que corresponde al aviso.
class FokiMoodAvatar extends StatelessWidget {
  const FokiMoodAvatar({
    super.key,
    this.kind,
    this.mood,
    this.size = 44,
  });

  final String? kind;
  final String? mood;
  final double size;

  @override
  Widget build(BuildContext context) {
    final resolved = fokiMoodForKind(kind, explicitMood: mood);
    return ClipRRect(
      borderRadius: BorderRadius.circular(12),
      child: Image.asset(
        'assets/images/foki/$resolved.png',
        width: size,
        height: size,
        fit: BoxFit.cover,
        excludeFromSemantics: true,
        errorBuilder: (_, _, _) => Container(
          width: size,
          height: size,
          color: AppColors.blue100,
          child: const Icon(
            Icons.notifications_outlined,
            size: 22,
            color: AppColors.primary,
          ),
        ),
      ),
    );
  }
}
