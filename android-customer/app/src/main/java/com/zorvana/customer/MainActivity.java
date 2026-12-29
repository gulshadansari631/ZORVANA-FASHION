
package com.zorvana.customer;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.content.Intent;
import android.net.Uri;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.webkit.WebResourceRequest;
import android.webkit.ValueCallback;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import org.json.JSONObject;
public class MainActivity extends Activity {

    private WebView webView;
    private View splashView;

    private ValueCallback<Uri[]> filePathCallback;
    private static final int FILE_CHOOSER_REQUEST_CODE = 1001;

    private static final String WEBSITE_URL =
            "https://zorvana-fashion.pages.dev/";

    private int dp(float value) {
        return (int) (value *
                getResources().getDisplayMetrics().density + 0.5f);
    }

    private View createSplashView() {

        LinearLayout splash = new LinearLayout(this);
        splash.setOrientation(LinearLayout.VERTICAL);
        splash.setGravity(Gravity.CENTER);
        splash.setBackgroundColor(Color.BLACK);
        splash.setPadding(dp(24), dp(24), dp(24), dp(24));

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.mipmap.ic_launcher);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);

        LinearLayout.LayoutParams logoParams =
                new LinearLayout.LayoutParams(dp(250), dp(250));
        splash.addView(logo, logoParams);

        TextView brand = new TextView(this);
        brand.setText("ZORVANA");
        brand.setTextColor(Color.WHITE);
        brand.setTextSize(30);
        brand.setGravity(Gravity.CENTER);
        brand.setTypeface(null, android.graphics.Typeface.BOLD);
        splash.addView(brand);

        TextView fashion = new TextView(this);
        fashion.setText("—  F A S H I O N  —");
        fashion.setTextColor(0xFFFFC928);
        fashion.setTextSize(14);
        fashion.setGravity(Gravity.CENTER);

        LinearLayout.LayoutParams fashionParams =
                new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.WRAP_CONTENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT);
        fashionParams.topMargin = dp(8);
        splash.addView(fashion, fashionParams);

        ProgressBar progress = new ProgressBar(this);
        progress.setIndeterminate(true);

        Drawable indicator = progress.getIndeterminateDrawable();
        if (indicator != null) {
            indicator.setColorFilter(
                    0xFFFFC928,
                    android.graphics.PorterDuff.Mode.SRC_IN);
        }

        LinearLayout.LayoutParams progressParams =
                new LinearLayout.LayoutParams(dp(38), dp(38));
        progressParams.topMargin = dp(45);
        splash.addView(progress, progressParams);

        TextView loading = new TextView(this);
        loading.setText("Loading...");
        loading.setTextColor(Color.WHITE);
        loading.setTextSize(16);
        loading.setGravity(Gravity.CENTER);

        LinearLayout.LayoutParams loadingParams =
                new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.WRAP_CONTENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT);
        loadingParams.topMargin = dp(12);
        splash.addView(loading, loadingParams);

        return splash;
    }

private void applyAndroidHomeDesign(WebView view) {
    String css = """
        .topbar, .hero, .offer-banner {
            display: none !important;
        }

        body {
            background: #f8f7ff !important;
            padding-bottom: 95px !important;
        }

        header {
            background: linear-gradient(135deg,#5120c9,#32108d) !important;
            border: none !important;
        }

        .head {
            background: transparent !important;
            padding: 16px 12px !important;
        }

        .menu-btn, .logo, .logo small,
        .head-actions button {
            color: white !important;
        }

        .search {
            background: white !important;
            border-radius: 14px !important;
        }

        .categories {
            background: white !important;
            gap: 24px !important;
        }

        .quick-cats {
            grid-template-columns: repeat(4,minmax(0,1fr)) !important;
            gap: 12px !important;
            padding: 12px !important;
            background: white !important;
            margin: 0 !important;
        }

        .quick-cat {
            border-radius: 14px !important;
            box-shadow: 0 2px 8px #00000010 !important;
            font-size: 13px !important;
        }

        .cat-icon {
            height: 75px !important;
            border-radius: 14px !important;
        }

        .service-strip {
            margin: 12px !important;
            border: none !important;
            border-radius: 15px !important;
            background: #eee9ff !important;
        }

        .wrap {
            margin: 20px auto !important;
            padding: 0 12px !important;
        }

        .section-head h2 {
            font-size: 22px !important;
        }

        .card {
            border-radius: 15px !important;
            box-shadow: 0 2px 9px #0000000b !important;
        }

        .card-img {
            height: 190px !important;
        }

        .bottom-nav {
            border-radius: 22px 22px 0 0 !important;
            box-shadow: 0 -3px 15px #00000012 !important;
        }

        .bottom-nav button {
            min-height: 75px !important;
            font-size: 12px !important;
        }

        .bottom-nav button span {
            font-size: 28px !important;
        }

        .bottom-nav button.active {
            color: #5120c9 !important;
        }
    """;

    String script =
        "(function(){"
        + "var s=document.getElementById('zvAndroidAppStyle');"
        + "if(!s){s=document.createElement('style');"
        + "s.id='zvAndroidAppStyle';document.head.appendChild(s);}"
        + "s.textContent=" + JSONObject.quote(css) + ";"
        + "var service=document.querySelector('.service-strip');"
        + "var cats=document.querySelector('.quick-cats');"
        + "if(service && cats){cats.parentNode.insertBefore(service,cats);}"
        + "var title=document.getElementById('sectionTitle');"
        + "if(title){title.textContent='Trending Now 🔥';}"
        + "var old=document.getElementById('zvCategoryHeading');"
        + "if(!old && cats){"
        + "old=document.createElement('h2');"
        + "old.id='zvCategoryHeading';"
        + "old.textContent='Shop by Category';"
        + "old.style.cssText='margin:20px 14px 8px;font-size:22px;font-weight:800';"
        + "cats.parentNode.insertBefore(old,cats);"
        + "}"
        + "})();";

    view.evaluateJavascript(script, null);
}

    private void hideSplash() {
        if (splashView != null &&
                splashView.getVisibility() == View.VISIBLE) {
            splashView.animate()
                    .alpha(0f)
                    .setDuration(250)
                    .withEndAction(() ->
                            splashView.setVisibility(View.GONE))
                    .start();
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        window.setStatusBarColor(Color.BLACK);
        window.setNavigationBarColor(Color.BLACK);
        window.clearFlags(
                WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        webView = new WebView(this);

        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        splashView = createSplashView();

        root.addView(splashView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        setContentView(root);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(false);

        webView.setBackgroundColor(Color.BLACK);

        webView.setWebViewClient(new WebViewClient() {

            @Override
            public boolean shouldOverrideUrlLoading(
                    WebView view,
                    WebResourceRequest request) {

                Uri uri = request.getUrl();

                if ("zorvana-fashion.pages.dev".equals(uri.getHost())) {
                    return false;
                }

                Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                startActivity(intent);
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                hideSplash();
                applyAndroidHomeDesign(view);
            }

            @Override
            public void onReceivedError(
                    WebView view,
                    WebResourceRequest request,
                    android.webkit.WebResourceError error) {

                if (request.isForMainFrame()) {
                    hideSplash();
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {

            @Override
            public boolean onShowFileChooser(
                    WebView webView,
                    ValueCallback<Uri[]> filePathCallback,
                    FileChooserParams fileChooserParams) {

                if (MainActivity.this.filePathCallback != null) {
                    MainActivity.this.filePathCallback.onReceiveValue(null);
                }

                MainActivity.this.filePathCallback = filePathCallback;

                try {
                    Intent intent = fileChooserParams.createIntent();
                    startActivityForResult(
                            intent,
                            FILE_CHOOSER_REQUEST_CODE
                    );
                    return true;

                } catch (Exception e) {
                    MainActivity.this.filePathCallback = null;
                    filePathCallback.onReceiveValue(null);
                    return false;
                }
            }
        });

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(WEBSITE_URL);
        }
    }

    @Override
    protected void onActivityResult(
            int requestCode,
            int resultCode,
            Intent data) {

        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == FILE_CHOOSER_REQUEST_CODE) {

            if (filePathCallback == null) {
                return;
            }

            Uri[] results = null;

            if (resultCode == Activity.RESULT_OK) {
                results = WebChromeClient.FileChooserParams
                        .parseResult(resultCode, data);
            }

            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);

        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onDestroy() {

        if (filePathCallback != null) {
            filePathCallback.onReceiveValue(null);
            filePathCallback = null;
        }

        if (webView != null) {
            webView.destroy();
            webView = null;
        }

        super.onDestroy();
    }
}
