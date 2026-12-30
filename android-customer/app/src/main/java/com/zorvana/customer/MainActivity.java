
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
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import org.json.JSONObject;
public class MainActivity extends Activity {

    private WebView webView;
    private SwipeRefreshLayout swipeRefreshLayout;
private boolean isRefreshing = false;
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
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    padding: 12px 9px !important;
    width: 100% !important;
}

.menu-btn {
    flex: 0 0 26px !important;
    padding: 0 !important;
    font-size: 21px !important;
}

.logo {
    flex: 0 0 auto !important;
    font-size: 16px !important;
}

.logo small {
    font-size: 8px !important;
    letter-spacing: 2px !important;
}

.search {
    flex: 1 1 0 !important;
    min-width: 0 !important;
    width: 100% !important;
    display: flex !important;
    background: white !important;
    border-radius: 14px !important;
    overflow: hidden !important;
}

.search input {
    flex: 1 !important;
    width: 0 !important;
    min-width: 0 !important;
    padding: 10px 7px !important;
    font-size: 14px !important;
}

.search button {
    flex: 0 0 38px !important;
    padding: 0 5px !important;
    font-size: 27px !important;
}

.head-actions {
    flex: 0 0 auto !important;
    gap: 3px !important;
}

.head-actions button {
    min-width: 29px !important;
    font-size: 23px !important;
}
        .categories {
            display: flex !important;
            background: white !important;
            gap: 24px !important;
            padding: 8px 14px 12px !important;
            overflow-x: auto !important;
            scrollbar-width: none !important;
        }

        .categories::-webkit-scrollbar {
            display: none !important;
        }

        .categories button {
            flex: 0 0 auto !important;
            font-size: 15px !important;
            color: #333 !important;
        }

        .categories button.active {
            color: #bd1740 !important;
        }

        .service-strip {
            display: grid !important;
            grid-template-columns: repeat(4,minmax(0,1fr)) !important;
            margin: 12px !important;
            padding: 14px 5px !important;
            border: none !important;
            border-radius: 15px !important;
            background: #eee9ff !important;
        }

        .service-item {
            font-size: 10px !important;
        }

        .service-item span {
            font-size: 23px !important;
        }

        .quick-cats {
            display: grid !important;
            grid-template-columns: repeat(4,minmax(0,1fr)) !important;
            gap: 10px !important;
            padding: 12px !important;
            background: white !important;
            margin: 0 !important;
        }

        .quick-cat {
            border-radius: 14px !important;
            box-shadow: 0 2px 8px #00000010 !important;
            font-size: 12px !important;
        }

        .cat-icon {
            height: 75px !important;
            border-radius: 14px !important;
        }

        #zvCategoryHeading {
            display: block !important;
            margin: 20px 14px 8px !important;
            font-size: 22px !important;
            font-weight: 800 !important;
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
            padding: 7px 2px !important;
        }

        .bottom-nav button {
            min-height: 70px !important;
            font-size: 12px !important;
            gap: 5px !important;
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
        + "var observer=null;"
        + "var applying=false;"
        + "function apply(){"
        + "if(applying)return;"
        + "applying=true;"
        + "if(observer)observer.disconnect();"

        + "var s=document.getElementById('zvAndroidAppStyle');"
        + "if(!s){s=document.createElement('style');"
        + "s.id='zvAndroidAppStyle';document.head.appendChild(s);}"
        + "if(s.textContent!==" + JSONObject.quote(css) + "){"
        + "s.textContent=" + JSONObject.quote(css) + ";}"

        + "var service=document.querySelector('.service-strip');"
        + "var cats=document.querySelector('.quick-cats');"
        + "if(service && cats && service.parentNode===cats.parentNode"
        + " && service.nextElementSibling!==cats){"
        + "cats.parentNode.insertBefore(service,cats);"
        + "}"

        + "if(cats){"
        + "var heading=document.getElementById('zvCategoryHeading');"
        + "if(!heading){"
        + "heading=document.createElement('h2');"
        + "heading.id='zvCategoryHeading';"
        + "heading.textContent='Shop by Category';"
        + "cats.parentNode.insertBefore(heading,cats);"
        + "}"
        + "}"

        + "var title=document.getElementById('sectionTitle');"
        + "if(title && title.textContent.trim()==='Latest Products'){"
        + "title.textContent='Trending Now 🔥';"
        + "}"
        + "applying=false;"
        + "if(observer)observer.observe(document.body,"
        + "{childList:true,subtree:true});"
        + "}"

        + "apply();"
        + "if(window.MutationObserver){"
        + "observer=new MutationObserver(function(){apply();});"
        + "observer.observe(document.body,{childList:true,subtree:true});"
        + "}"
        + "setTimeout(apply,300);"
        + "setTimeout(apply,900);"
        + "setTimeout(apply,1800);"
        + "})();";

        String searchScreen = """
        (function(){
        if(document.getElementById('zvSearchScreen'))return;
        window.searchProducts=function(){
          var original=document.getElementById('searchInput');
          var q=String(original?original.value:'').trim().toLowerCase();
          if(!q)return;

          function showResults(){
            var list=(typeof allProducts!=='undefined'&&Array.isArray(allProducts))?allProducts:[];
            var items=list.filter(function(p){
                            return [p.name,p.category,p.product_type,p.description]
                .some(function(v){
                  return String(v||'').toLowerCase().split(/[^a-z0-9]+/)
                    .some(function(word){return word.startsWith(q);});
                });
            });

            var title=document.getElementById('sectionTitle');
            if(title)title.textContent='Search Results';

            if(typeof renderGrid==='function'){
              renderGrid('productGrid',items,'No matching products found.');
            }

            document.querySelectorAll('.home-section').forEach(function(s){
              s.style.display='none';
            });

            var shop=document.getElementById('shop');
            if(shop)shop.scrollIntoView({behavior:'smooth'});

            if(typeof setNav==='function')setNav('search');
          }

          if(typeof allProducts!=='undefined'&&Array.isArray(allProducts)&&allProducts.length){
            showResults();
          }else if(typeof loadProducts==='function'){
            loadProducts().then(showResults);
          }
        };
        var screen=document.createElement('div');
        screen.id='zvSearchScreen';
        screen.style.cssText='display:none;position:fixed;inset:0;z-index:999999;background:white;flex-direction:column;font-family:Arial;';

        var top=document.createElement('div');
        top.style.cssText='display:flex;align-items:center;gap:12px;padding:15px;background:#f2efff;';

        var back=document.createElement('button');
        back.textContent='←';
        back.style.cssText='border:0;background:none;font-size:28px;';
        back.onclick=function(){screen.style.display='none';};

        var input=document.createElement('input');
        input.id='zvSearchInput';
        input.placeholder='Search products...';
        input.style.cssText='flex:1;min-width:0;padding:13px;border:0;border-radius:12px;font-size:16px;';

        top.appendChild(back);
        top.appendChild(input);
        screen.appendChild(top);

        var content=document.createElement('div');
        content.style.cssText='padding:20px;overflow:auto;';

        var recentTitle=document.createElement('h3');
        recentTitle.textContent='Recent Searches';
        content.appendChild(recentTitle);

        var recent=document.createElement('div');
        content.appendChild(recent);

        function showRecent(){
          recent.innerHTML='';
          var items=[];
          try{items=JSON.parse(localStorage.getItem('zv_recent_searches')||'[]');}catch(e){}
          items.forEach(function(q){
            var b=document.createElement('button');
            b.textContent='◷  '+q;
            b.style.cssText='display:block;width:100%;text-align:left;padding:12px;border:0;border-bottom:1px solid #eee;background:white;font-size:15px;';
            b.onclick=function(){runSearch(q);};
            recent.appendChild(b);
          });
        }

        function runSearch(q){
          q=String(q||'').trim();
          if(!q)return;
          var items=[];
          try{items=JSON.parse(localStorage.getItem('zv_recent_searches')||'[]');}catch(e){}
          items=[q].concat(items.filter(function(x){return x.toLowerCase()!==q.toLowerCase();})).slice(0,8);
          localStorage.setItem('zv_recent_searches',JSON.stringify(items));
          screen.style.display='none';
          var original=document.getElementById('searchInput');
          if(original)original.value=q;
          if(typeof window.searchProducts==='function')window.searchProducts();
          showRecent();
        }

        input.onkeydown=function(e){
          if(e.key==='Enter'){e.preventDefault();runSearch(input.value);}
        };

        var heading=document.createElement('h3');
        heading.textContent='Recommended Categories';
        heading.style.marginTop='28px';
        content.appendChild(heading);

        var grid=document.createElement('div');
        grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;';

        ['Men','Women','Kids','Shoes','Watches','Accessories'].forEach(function(name){
          var b=document.createElement('button');
          b.textContent=name;
          b.style.cssText='padding:22px 8px;border:1px solid #e4def8;border-radius:14px;background:#f8f6ff;font-size:16px;font-weight:bold;color:#32108d;';
          b.onclick=function(){runSearch(name);};
          grid.appendChild(b);
        });

        content.appendChild(grid);
        screen.appendChild(content);
        document.body.appendChild(screen);
        showRecent();

        window.zvOpenSearch=function(){
          screen.style.display='flex';
          input.value='';
          showRecent();
          input.focus();
        };

        var original=document.getElementById('searchInput');
        if(original){
          original.onfocus=function(){window.zvOpenSearch();};
          var button=original.parentElement.querySelector('button');
          if(button)button.onclick=window.zvOpenSearch;
        }
        })();
        """;
view.evaluateJavascript("document.querySelector('.topbar').style.display='none';", null);
    view.evaluateJavascript(searchScreen, null);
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

        swipeRefreshLayout = new SwipeRefreshLayout(this);

webView = new WebView(this);

swipeRefreshLayout.addView(webView,
        new SwipeRefreshLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

root.addView(swipeRefreshLayout,
        new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        splashView = createSplashView();

        root.addView(splashView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        setContentView(root);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
                // Keep WebView below Android status bar.
        root.setOnApplyWindowInsetsListener((v, insets) -> {
    int topInset = insets.getSystemWindowInsetTop();

    FrameLayout.LayoutParams refreshParams =
            (FrameLayout.LayoutParams) swipeRefreshLayout.getLayoutParams();
    refreshParams.topMargin = topInset;
    swipeRefreshLayout.setLayoutParams(refreshParams);

    FrameLayout.LayoutParams splashParams =
            (FrameLayout.LayoutParams) splashView.getLayoutParams();
    splashParams.topMargin = topInset;
    splashView.setLayoutParams(splashParams);

    return insets;
});

root.requestApplyInsets();
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        swipeRefreshLayout.setColorSchemeColors(
        Color.rgb(81, 32, 201));

swipeRefreshLayout.setOnRefreshListener(() -> {
    isRefreshing = true;
    webView.reload();
});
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
                swipeRefreshLayout.setRefreshing(false);
isRefreshing = false;
            }

@Override
public void onReceivedError(
        WebView view,
        WebResourceRequest request,
        android.webkit.WebResourceError error) {

    if (request.isForMainFrame()) {
        hideSplash();
        swipeRefreshLayout.setRefreshing(false);
        isRefreshing = false;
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
