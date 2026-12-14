package com.example.app_emprendeu

import android.Manifest
import android.annotation.SuppressLint
import android.app.ActivityManager
import android.app.KeyguardManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Rect
import android.os.Build
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.Person
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat
import com.google.firebase.messaging.RemoteMessage
import io.flutter.plugins.firebase.messaging.FlutterFirebaseMessagingService
import java.util.concurrent.atomic.AtomicInteger

/**
 * Servicio FCM nativo para mostrar avisos estilo conversación con la cara circular de Foki
 * a la izquierda desde la vista contraída (`MessagingStyle` + `ShortcutInfoCompat` con
 * `IconCompat.createWithBitmap` circular compacto de 144x144 y sin `setLargeIcon` para
 * evitar cuadros duplicados o vacíos a la derecha en HyperOS / Android 15).
 *
 * Hereda de [FlutterFirebaseMessagingService] para conservar intacta la renovación de tokens
 * del plugin `firebase_messaging`.
 */
class FokiMessagingService : FlutterFirebaseMessagingService() {

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)
        // Si el mensaje ya traía bloque `notification` (APKs viejos / consola Firebase),
        // Android lo maneja solo; si la app está abierta, `PushGate` pinta el SnackBar.
        if (remoteMessage.notification != null || isAppInForeground()) {
            return
        }

        val data = remoteMessage.data
        val title = data["titulo"]?.trim().orEmpty()
        val body = data["cuerpo"]?.trim().orEmpty()
        if (title.isEmpty() && body.isEmpty()) {
            return
        }

        val mood = resolveMood(data["tipo"], data["mood"])
        val route = data["ruta"]?.trim().takeIf { !it.isNullOrEmpty() }
        showFokiNotification(
            title = title.ifEmpty { "Foki · EmprendeU" },
            body = body,
            mood = mood,
            route = route,
        )
    }

    @SuppressLint("MissingPermission")
    private fun showFokiNotification(
        title: String,
        body: String,
        mood: String,
        route: String?,
    ) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ActivityCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            return
        }

        ensureNotificationChannel(this)

        val notificationId = nextId.incrementAndGet()
        val launchIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            if (route != null) putExtra(EXTRA_ROUTE, route)
        }
        val pendingIntent = PendingIntent.getActivity(
            this,
            notificationId,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val drawableRes = drawableForMood(mood)
        val circularAvatar = loadCircularAvatar(drawableRes)
        val avatarIcon = circularAvatar?.let { IconCompat.createWithBitmap(it) }

        val selfUser = Person.Builder()
            .setName("EmprendeU")
            .setKey("emprendeu_self")
            .build()

        val foki = Person.Builder()
            .setName(title)
            .setKey("foki_$mood")
            .setImportant(true)
            .apply { if (avatarIcon != null) setIcon(avatarIcon) }
            .build()

        val shortcutId = "foki_v2_$mood"
        runCatching {
            ShortcutManagerCompat.removeDynamicShortcuts(this, listOf("foki_$mood"))
            val shortcutIntent = Intent(this, MainActivity::class.java).apply {
                action = Intent.ACTION_VIEW
            }
            val shortcut = ShortcutInfoCompat.Builder(this, shortcutId)
                .setShortLabel(title)
                .setLongLived(true)
                .setPerson(foki)
                .setIntent(shortcutIntent)
                .apply { if (avatarIcon != null) setIcon(avatarIcon) }
                .build()
            ShortcutManagerCompat.pushDynamicShortcut(this, shortcut)
        }

        val style = NotificationCompat.MessagingStyle(selfUser)
            .setGroupConversation(false)
            .addMessage(body.ifEmpty { title }, System.currentTimeMillis(), foki)

        val builder = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_foki)
            .setColor(0xFF0A1A44.toInt())
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(style)
            .setShortcutId(shortcutId)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)

        NotificationManagerCompat.from(this).notify(notificationId, builder.build())
    }

    private fun loadCircularAvatar(resId: Int): Bitmap? {
        val src = BitmapFactory.decodeResource(resources, resId) ?: return null
        val size = minOf(src.width, src.height)
        val out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(out)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        val dst = Rect(0, 0, size, size)
        canvas.drawCircle(size / 2f, size / 2f, size / 2f, paint)
        paint.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
        val dx = (src.width - size) / 2
        val dy = (src.height - size) / 2
        canvas.drawBitmap(src, Rect(dx, dy, dx + size, dy + size), dst, paint)
        src.recycle()
        return out
    }

    private fun isAppInForeground(): Boolean {
        val km = getSystemService(KeyguardManager::class.java)
        if (km != null && km.isKeyguardLocked) return false
        val am = getSystemService(ActivityManager::class.java) ?: return false
        val procs = am.runningAppProcesses ?: return false
        return procs.any {
            it.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND &&
                it.processName == packageName
        }
    }

    companion object {
        const val CHANNEL_ID = "emprendeu_avisos"
        const val EXTRA_ROUTE = "foki_route"

        private val nextId = AtomicInteger(1000)

        private val validMoods = setOf(
            "bienvenida",
            "feliz",
            "celebrando",
            "pensando",
            "duda",
            "esperando",
            "triste",
            "enojado",
            "descansando",
        )

        fun ensureNotificationChannel(context: Context) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Avisos de EmprendeU",
                NotificationManager.IMPORTANCE_HIGH,
            ).apply {
                description = "Mentorías, compromisos, capacitaciones y avisos de Foki"
            }
            context.getSystemService(NotificationManager::class.java)
                ?.createNotificationChannel(channel)
        }

        fun resolveMood(kind: String?, explicitMood: String?): String {
            if (explicitMood != null && validMoods.contains(explicitMood)) {
                return explicitMood
            }
            val k = kind.orEmpty()
            if (k.startsWith("anuncio:")) {
                val custom = k.removePrefix("anuncio:")
                if (validMoods.contains(custom)) return custom
            }
            return when (k) {
                "sesion_agendada", "sesion_registrada" -> "bienvenida"
                "sesion_realizada" -> "feliz"
                "sesion_cancelada" -> "triste"
                "recordatorio_sesion" -> "esperando"
                "compromiso_nuevo" -> "pensando"
                "recordatorio_compromiso" -> "duda"
                "compromiso_vencido" -> "triste"
                "recomendacion_nueva" -> "pensando"
                "capacitacion_nueva" -> "bienvenida"
                "capacitacion_inscrito" -> "feliz"
                "etapa_avanzada" -> "celebrando"
                "insignia_ganada" -> "feliz"
                "ausencia_leve" -> "esperando"
                "ausencia_media" -> "triste"
                "ausencia_alta" -> "enojado"
                else -> "bienvenida"
            }
        }

        private fun drawableForMood(mood: String): Int = when (mood) {
            "feliz" -> R.drawable.foki_feliz
            "celebrando" -> R.drawable.foki_celebrando
            "pensando" -> R.drawable.foki_pensando
            "duda" -> R.drawable.foki_duda
            "esperando" -> R.drawable.foki_esperando
            "triste" -> R.drawable.foki_triste
            "enojado" -> R.drawable.foki_enojado
            "descansando" -> R.drawable.foki_descansando
            else -> R.drawable.foki_bienvenida
        }
    }
}
