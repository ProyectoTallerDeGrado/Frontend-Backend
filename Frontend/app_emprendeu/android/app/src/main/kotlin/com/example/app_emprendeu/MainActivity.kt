package com.example.app_emprendeu

import android.content.Intent
import android.os.Bundle
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private var fokiPushChannel: MethodChannel? = null
    private var pendingInitialRoute: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        FokiMessagingService.ensureNotificationChannel(this)
        pendingInitialRoute = extractRoute(intent)
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        fokiPushChannel = MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            FOKI_PUSH_CHANNEL,
        ).also { channel ->
            channel.setMethodCallHandler { call, result ->
                when (call.method) {
                    "getInitialRoute" -> {
                        result.success(pendingInitialRoute)
                        pendingInitialRoute = null
                    }
                    else -> result.notImplemented()
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val route = extractRoute(intent) ?: return
        val channel = fokiPushChannel
        if (channel != null) {
            channel.invokeMethod("onRouteOpened", route)
        } else {
            pendingInitialRoute = route
        }
    }

    private fun extractRoute(intent: Intent?): String? {
        val route = intent?.getStringExtra(FokiMessagingService.EXTRA_ROUTE)?.trim()
        intent?.removeExtra(FokiMessagingService.EXTRA_ROUTE)
        return route?.takeIf { it.isNotEmpty() }
    }

    companion object {
        private const val FOKI_PUSH_CHANNEL = "emprendeu/foki_push"
    }
}
