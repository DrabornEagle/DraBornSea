package com.draborneagle.drabornsea;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.ArrayList;

public final class MainActivity extends Activity {
    private static final String LOCAL = "https://appassets.androidplatform.net";
    private WebView web;
    private ValueCallback<Uri[]> pendingFiles;
    private GeolocationPermissions.Callback locationCallback;
    private String requestingOrigin;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff092148);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, windowInsets) -> {
                Insets inset = windowInsets.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(inset.left, inset.top, inset.right, inset.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        WebSettings opts = web.getSettings();
        opts.setJavaScriptEnabled(true);
        opts.setDomStorageEnabled(true);
        opts.setGeolocationEnabled(true);
        opts.setAllowFileAccess(false);
        opts.setAllowContentAccess(false);
        opts.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        opts.setUserAgentString(opts.getUserAgentString()+" DraBornSea/0.1 (+https://www.draborneagle.com/DraBornSea/)");
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (!"appassets.androidplatform.net".equals(u.getHost()) || !"https".equals(u.getScheme())) return null;
                String path = u.getPath();
                if (path == null || !path.matches("/[a-zA-Z0-9_./-]+") || path.contains("..")) return missing();
                String mime = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" :
                    path.endsWith(".webp") ? "image/webp" : path.endsWith(".png") ? "image/png" :
                    path.endsWith(".woff2") ? "font/woff2" : "text/html";
                try {
                    return new WebResourceResponse(mime,mime.startsWith("text/")?"utf-8":null,
                        200,"OK",Collections.singletonMap("Cache-Control","no-cache"), getAssets().open(path.substring(1)));
                } catch(IOException ex) { return missing(); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req) {
                Uri u=req.getUrl();
                if (u.toString().startsWith(LOCAL+"/")) return false;
                if (req.isForMainFrame() && ("https".equals(u.getScheme()) || "tel".equals(u.getScheme()) || "mailto".equals(u.getScheme()))) {
                    try { startActivity(new Intent("tel".equals(u.getScheme())?Intent.ACTION_DIAL:Intent.ACTION_VIEW,u)); }
                    catch(android.content.ActivityNotFoundException ignored) {}
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params) {
                if (view.getUrl()==null || !view.getUrl().startsWith(LOCAL+"/")) return false;
                if (pendingFiles!=null) pendingFiles.onReceiveValue(null);
                pendingFiles=cb;
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("image/*");
                pick.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/jpeg","image/png","image/webp"});
                pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
                try { startActivityForResult(pick,41); }
                catch(android.content.ActivityNotFoundException e) { pendingFiles=null; cb.onReceiveValue(null); }
                return true;
            }
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (!(LOCAL.equals(origin) || (LOCAL+"/").equals(origin))) { cb.invoke(origin,false,false); return; }
                if (canLocate()) { cb.invoke(origin,true,false); return; }
                if (locationCallback!=null) { cb.invoke(origin,false,false); return; }
                locationCallback=cb;
                requestingOrigin=origin;
                requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION,Manifest.permission.ACCESS_FINE_LOCATION},42);
            }
        });
        if (Build.VERSION.SDK_INT>=33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::goBack);
        web.loadUrl(LOCAL+"/index.html");
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain","utf-8",404,"Not found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    private boolean canLocate() {
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED ||
               checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED;
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results) {
        super.onRequestPermissionsResult(code,permissions,results);
        if (code==42 && locationCallback!=null) {
            locationCallback.invoke(requestingOrigin,canLocate(),false);
            locationCallback=null;
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        if(code==41 && pendingFiles!=null) {
            ArrayList<Uri> picked=new ArrayList<>();
            if(result==RESULT_OK && data!=null) {
                if(data.getClipData()!=null) {
                    for(int i=0;i<Math.min(data.getClipData().getItemCount(),6);i++)
                        addUri(picked,data.getClipData().getItemAt(i).getUri());
                } else addUri(picked,data.getData());
            }
            pendingFiles.onReceiveValue(picked.isEmpty()?null:picked.toArray(new Uri[0]));
            pendingFiles=null;
        }
    }
    private void addUri(ArrayList<Uri> list,Uri uri) {
        if (uri!=null && "content".equals(uri.getScheme()) &&
            checkUriPermission(uri,android.os.Process.myPid(),android.os.Process.myUid(),Intent.FLAG_GRANT_READ_URI_PERMISSION)==PackageManager.PERMISSION_GRANTED)
            list.add(uri);
    }
    private void goBack(){
        web.evaluateJavascript("Boolean(window.seaBack && window.seaBack())",value->{
            if(!"true".equals(value)) moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed(){goBack();}
    @Override protected void onPause(){if(web!=null)web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    @Override protected void onDestroy(){if(web!=null) web.destroy();super.onDestroy();}
}
