package com.omkar.panchang;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import org.json.JSONObject;

/**
 * Home-screen widget: today's tithi and vrat, and tomorrow's.
 * The app writes the coming 90 days to SharedPreferences ("CapacitorStorage", key "widget");
 * the widget only looks up today's and tomorrow's date, so it stays right after midnight
 * without the app running (Android redraws it every 30 minutes).
 */
public class VratWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    public static void updateAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, VratWidget.class));
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
    }

    private static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.vrat_widget);
        Intent open = new Intent(ctx, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_root, pi);

        SharedPreferences sp = ctx.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        JSONObject days = null, labels = null;
        try {
            JSONObject all = new JSONObject(sp.getString("widget", "{}"));
            days = all.optJSONObject("days");
            labels = all.optJSONObject("labels");
        } catch (Exception ignored) { }
        if (labels == null) labels = new JSONObject();
        String lToday = labels.optString("today", "आज"), lTomorrow = labels.optString("tomorrow", "उद्या");
        String lStale = labels.optString("stale", "माहिती जुनी झाली — ॲप एकदा उघडा");

        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        Calendar c = Calendar.getInstance();
        JSONObject today = days == null ? null : days.optJSONObject(f.format(c.getTime()));
        c.add(Calendar.DAY_OF_MONTH, 1);
        JSONObject tomorrow = days == null ? null : days.optJSONObject(f.format(c.getTime()));

        if (today == null) {
            v.setTextViewText(R.id.w_date, "पंचांग");
            v.setTextViewText(R.id.w_tithi, lStale);
            v.setViewVisibility(R.id.w_vrat, View.GONE);
            v.setViewVisibility(R.id.w_extra, View.GONE);
            v.setTextViewText(R.id.w_tomorrow, "");
            return v;
        }
        v.setTextViewText(R.id.w_date, lToday + " · " + today.optString("l"));
        v.setTextViewText(R.id.w_tithi, today.optString("t"));
        String vrat = today.optString("v");
        v.setViewVisibility(R.id.w_vrat, vrat.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.w_vrat, "🙏 " + vrat);
        String extra = today.optString("x");
        v.setViewVisibility(R.id.w_extra, extra.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.w_extra, extra);
        String tv = tomorrow == null ? "" : tomorrow.optString("v");
        v.setTextViewText(R.id.w_tomorrow, tomorrow == null ? ""
                : lTomorrow + ": " + (tv.isEmpty() ? tomorrow.optString("t") : "🙏 " + tv));
        return v;
    }
}
