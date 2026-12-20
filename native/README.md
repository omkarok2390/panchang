# पंचांग Android app (Capacitor 6)

Web files live one level up (`../`); this folder only wraps them.

Build the debug APK:

    export PATH=<node 20>/bin:$PATH JAVA_HOME=<jdk 17+> ANDROID_HOME=<android sdk>
    npm run copy-web && npx cap sync android
    cd android && systemd-run --user --scope -q -p MemoryMax=3500M nice ./gradlew --no-daemon assembleDebug
    cp app/build/outputs/apk/debug/app-debug.apk ../../Panchang.apk

Native parts: `VratWidget.java` (home-screen widget, reads "widget" from CapacitorStorage),
`WidgetBridgePlugin.java` (lets the web app redraw the widget). Reminders: `../vrat.js`.
