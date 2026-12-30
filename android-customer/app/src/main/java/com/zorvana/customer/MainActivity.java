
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

    String searchFix =
        "(function(){"
        + "function fixSearch(){"
        + "var input=document.getElementById('searchInput');"
        + "if(!input)return;"
        + "window.searchProducts=function(){"
        + "var q=String(input.value||'').trim().toLowerCase();"
        + "if(!q){"
        + "if(typeof showAllProducts==='function')showAllProducts();"
        + "return;"
        + "}"
        + "function runSearch(){"
        + "var list=(typeof allProducts!=='undefined'&&Array.isArray(allProducts))?allProducts:[];"
        + "var items=list.filter(function(p){"
        + "var text=[p.name,p.category,p.product_type,p.description]"
        + ".map(function(v){return String(v||'').toLowerCase();}).join(' ');"
        + "return text.includes(q);"
        + "});"
        + "document.getElementById('sectionTitle').textContent='Search Results';"
        + "if(typeof renderGrid==='function')"
        + "renderGrid('productGrid',items,'No matching products found.');"
        + "document.querySelectorAll('.home-section').forEach(function(s){s.style.display='none';});"
        + "document.getElementById('shop').scrollIntoView({behavior:'smooth'});"
        + "if(typeof setNav==='function')setNav('search');"
        + "}"
        + "if(typeof allProducts!=='undefined'&&Array.isArray(allProducts)&&allProducts.length){"
        + "runSearch();"
        + "}else if(typeof loadProducts==='function'){"
        + "loadProducts().then(runSearch);"
        + "}"
        + "};"
        + "input.onkeydown=function(e){"
        + "if(e.key==='Enter'){e.preventDefault();window.searchProducts();}"
        + "};"
        + "}"
               + "function fixSections(){"
        + "var cats=document.querySelector('.quick-cats');"
        + "var service=document.querySelector('.service-strip');"
        + "var shop=document.getElementById('shop');"
        + "if(cats){"
        + "cats.style.setProperty('display','grid','important');"
        + "cats.style.setProperty('visibility','visible','important');"
        + "var heading=document.getElementById('zvCategoryHeading');"
        + "if(!heading){"
        + "heading=document.createElement('h2');"
        + "heading.id='zvCategoryHeading';"
        + "heading.textContent='Shop by Category';"
        + "}"
        + "if(cats.parentNode && heading.nextElementSibling!==cats){"
        + "cats.parentNode.insertBefore(heading,cats);"
        + "}"
        + "}"
        + "if(service){"
        + "service.style.setProperty('display','grid','important');"
        + "service.style.setProperty('visibility','visible','important');"
        + "service.style.setProperty('grid-template-columns','repeat(4,minmax(0,1fr))','important');"
        + "if(cats && cats.parentNode){"
        + "cats.parentNode.insertBefore(service,cats);"
        + "}"
        + "}"
        + "}"
        + "setTimeout(fixSearch,500);"
        + "setTimeout(fixSections,500);"
        + "setTimeout(fixSections,1500);"
        + "})();";

    view.evaluateJavascript(script, null);
        String searchScreen =
        "(function(){"
        + "if(document.getElementById('zvSearchScreen'))return;"
        + "var style=document.createElement('style');"
        + "style.textContent="
        + "'#zvSearchScreen{display:none;position:fixed;inset:0;z-index:999999;background:#fff;font-family:Arial,sans-serif;overflow:auto;padding-bottom:25px;}'"
        + "+'#zvSearchTop{display:flex;align-items:center;gap:12px;padding:16px 14px;background:#dceaff;}'"
        + "+'#zvSearchBack{border:0;background:none;font-size:28px;color:#222;}'"
        + "+'#zvSearchInput{flex:1;min-width:0;border:1px solid #9bb9e8;border-radius:30px;padding:14px;font-size:17px;background:white;}'"
        + "+'.zvSearchHeading{font-size:20px;font-weight:700;margin:25px 20px 15px;}'"
        + "+'#zvRecentList{display:flex;flex-wrap:wrap;gap:10px;padding:0 18px;}'"
        + "+'.zvRecent{border:1px solid #ddd;border-radius:22px;padding:10px 15px;background:#f7f8fa;font-size:14px;}'"
        + "+'#zvRecommended{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px;padding:15px;background:#e2f4ff;border-radius:18px;}'"
        + "+'.zvRecommendItem{background:white;border-radius:14px;padding:18px 5px;text-align:center;font-weight:bold;border:0;font-size:14px;}'";
        document.head.appendChild(style);

        var screen=document.createElement('div');
        screen.id='zvSearchScreen';
        screen.innerHTML=
        '<div id="zvSearchTop"><button id="zvSearchBack">←</button><input id="zvSearchInput" placeholder="Search products..." type="search"></div>'
        + '<div class="zvSearchHeading">Recent Searches</div>'
        + '<div id="zvRecentList"></div>'
        + '<div class="zvSearchHeading">Recommended Categories</div>'
        + '<div id="zvRecommended">'
        + '<button class="zvRecommendItem" data-q="Men">👔<br>Men</button>'
        + '<button class="zvRecommendItem" data-q="Women">👗<br>Women</button>'
        + '<button class="zvRecommendItem" data-q="Kids">🧒<br>Kids</button>'
        + '<button class="zvRecommendItem" data-q="Shoes">👟<br>Shoes</button>'
        + '<button class="zvRecommendItem" data-q="Watches">⌚<br>Watches</button>'
        + '<button class="zvRecommendItem" data-q="Accessories">👜<br>Accessories</button>'
        + '</div>';
        document.body.appendChild(screen);

        var original=document.getElementById('searchInput');
        var box=document.getElementById('zvSearchInput');

        function showRecent(){
          var data=[];
          try{data=JSON.parse(localStorage.getItem('zv_recent_searches')||'[]');}catch(e){}
          var list=document.getElementById('zvRecentList');
          list.innerHTML='';
          data.forEach(function(q){
            var b=document.createElement('button');
            b.className='zvRecent';
            b.textContent=q;
            b.onclick=function(){run(q);};
            list.appendChild(b);
          });
        }

        function openSearch(){
          screen.style.display='block';
          box.value=original.value||'';
          showRecent();
          setTimeout(function(){box.focus();},100);
        }

        function closeSearch(){
          screen.style.display='none';
          box.blur();
        }

        function run(q){
          q=String(q||'').trim();
          if(!q)return;
          var data=[];
          try{data=JSON.parse(localStorage.getItem('zv_recent_searches')||'[]');}catch(e){}
          data=[q].concat(data.filter(function(x){return x.toLowerCase()!==q.toLowerCase();})).slice(0,8);
          localStorage.setItem('zv_recent_searches',JSON.stringify(data));
          original.value=q;
          closeSearch();
          if(typeof window.searchProducts==='function')window.searchProducts();
        }

        original.addEventListener('focus',openSearch);
        original.addEventListener('click',openSearch);
        document.getElementById('zvSearchBack').onclick=function(){
          closeSearch();
        };
        box.addEventListener('keydown',function(e){
          if(e.key==='Enter'){e.preventDefault();run(box.value);}
        });
        document.querySelectorAll('.zvRecommendItem').forEach(function(b){
          b.onclick=function(){run(b.getAttribute('data-q'));};
        });
        showRecent();
    })();
view.evaluateJavascript(searchFix, null);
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
                // Keep WebView below Android status bar.
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int topInset = insets.getSystemWindowInsetTop();

            FrameLayout.LayoutParams webParams =
                    (FrameLayout.LayoutParams) webView.getLayoutParams();
            webParams.topMargin = topInset;
            webView.setLayoutParams(webParams);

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
