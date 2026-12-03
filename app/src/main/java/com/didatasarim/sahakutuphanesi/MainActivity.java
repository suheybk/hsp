package com.didatasarim.sahakutuphanesi;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

/**
 * Thin native shell. The whole interface lives in assets/www and is served to the
 * app WebView from a private https origin. A second WebView, without the bridge,
 * shows publishers' own pages; PDF links tapped there are saved into the library.
 */
public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/index.html";
    private static final int REQ_IMPORT = 41;
    private static final long MAX_BYTES = 400L * 1024 * 1024;
    private static final int BRAND = Color.rgb(0x0E, 0x4D, 0x4A);
    private static final Pattern STD_ID = Pattern.compile("^[a-z0-9]{1,24}$");
    private static final Pattern DOC_ID = Pattern.compile("^[a-z0-9]{1,24}-[0-9]{1,16}$");
    private static final Pattern DOC_FILE = Pattern.compile("^[a-z0-9]{1,24}-[0-9]{1,16}\\.pdf$");

    private static final Map<String, String> MIME = new HashMap<>();

    static {
        MIME.put("html", "text/html");
        MIME.put("js", "text/javascript");
        MIME.put("mjs", "text/javascript");
        MIME.put("css", "text/css");
        MIME.put("json", "application/json");
        MIME.put("svg", "image/svg+xml");
        MIME.put("png", "image/png");
        MIME.put("gif", "image/gif");
        MIME.put("jpg", "image/jpeg");
        MIME.put("wasm", "application/wasm");
        MIME.put("pdf", "application/pdf");
        MIME.put("ttf", "font/ttf");
        MIME.put("woff2", "font/woff2");
        MIME.put("txt", "text/plain");
    }

    private final ExecutorService io = Executors.newFixedThreadPool(2);
    private final Handler main = new Handler(Looper.getMainLooper());

    private WebView appView;
    private WebView browserView;
    private LinearLayout browserPane;
    private TextView browserTitle;
    private ProgressBar browserProgress;
    private File docsDir;
    private String browserStdId = "other";
    private String importStdId = "other";
    private boolean clearBrowserHistory;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        docsDir = new File(getFilesDir(), "docs");
        if (!docsDir.exists()) {
            //noinspection ResultOfMethodCallIgnored
            docsDir.mkdirs();
        }
        cleanPartials();

        if (Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(BRAND);
            getWindow().setNavigationBarColor(BRAND);
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BRAND);
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                if (Build.VERSION.SDK_INT >= 30) {
                    Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                            | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    v.setPadding(i.left, i.top, i.right, i.bottom);
                } else {
                    v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                            insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
                }
                return insets;
            }
        });

        appView = new WebView(this);
        setUpAppView();
        root.addView(appView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        browserPane = buildBrowserPane();
        browserPane.setVisibility(View.GONE);
        root.addView(browserPane, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        setContentView(root);

        if (savedInstanceState == null) {
            appView.loadUrl(HOME);
        } else {
            appView.restoreState(savedInstanceState);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        appView.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        io.shutdownNow();
        appView.destroy();
        browserView.destroy();
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (browserPane.getVisibility() == View.VISIBLE) {
            if (browserView.canGoBack()) {
                browserView.goBack();
            } else {
                closeBrowser();
            }
            return;
        }
        if (appView.canGoBack()) {
            appView.goBack();
            return;
        }
        super.onBackPressed();
    }

    // ------------------------------------------------------------------ app view

    @SuppressLint("SetJavaScriptEnabled")
    private void setUpAppView() {
        WebSettings s = appView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setSupportMultipleWindows(false);
        appView.setBackgroundColor(Color.rgb(0xF6, 0xF1, 0xE7));
        appView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        appView.addJavascriptInterface(new Bridge(), "Native");
        appView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) {
                    return serve(u);
                }
                String scheme = u.getScheme();
                if ("http".equals(scheme) || "https".equals(scheme)) {
                    // The app view never talks to the network.
                    return notFound();
                }
                return null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) {
                    return false;
                }
                openExternally(u.toString());
                return true;
            }
        });
    }

    private WebResourceResponse serve(Uri u) {
        String path = u.getPath();
        if (path == null || path.contains("..")) {
            return notFound();
        }
        try {
            if (path.startsWith("/assets/")) {
                String rel = path.substring("/assets/".length());
                if (rel.isEmpty()) {
                    rel = "index.html";
                }
                InputStream in = getAssets().open("www/" + rel);
                return ok(mimeOf(rel), in, -1);
            }
            if (path.startsWith("/docs/")) {
                String name = path.substring("/docs/".length());
                if (!DOC_FILE.matcher(name).matches()) {
                    return notFound();
                }
                File f = new File(docsDir, name);
                if (!f.isFile()) {
                    return notFound();
                }
                return ok("application/pdf", new FileInputStream(f), f.length());
            }
        } catch (IOException e) {
            return notFound();
        }
        return notFound();
    }

    private static String mimeOf(String name) {
        int dot = name.lastIndexOf('.');
        String ext = dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
        String m = MIME.get(ext);
        return m == null ? "application/octet-stream" : m;
    }

    private static WebResourceResponse ok(String mime, InputStream in, long length) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        if (length >= 0) {
            h.put("Content-Length", String.valueOf(length));
        }
        boolean text = mime.startsWith("text/") || mime.equals("application/json") || mime.equals("image/svg+xml");
        return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", h, in);
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }

    // -------------------------------------------------------------- browser pane

    @SuppressLint("SetJavaScriptEnabled")
    private LinearLayout buildBrowserPane() {
        LinearLayout pane = new LinearLayout(this);
        pane.setOrientation(LinearLayout.VERTICAL);
        pane.setBackgroundColor(Color.WHITE);

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackgroundColor(BRAND);

        TextView close = new TextView(this);
        close.setText("✕");
        close.setTextColor(Color.WHITE);
        close.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
        close.setGravity(Gravity.CENTER);
        close.setContentDescription("Kapat");
        close.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                closeBrowser();
            }
        });
        bar.addView(close, new LinearLayout.LayoutParams(dp(52), dp(52)));

        browserTitle = new TextView(this);
        browserTitle.setTextColor(Color.WHITE);
        browserTitle.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        browserTitle.setSingleLine(true);
        browserTitle.setEllipsize(TextUtils.TruncateAt.END);
        browserTitle.setPadding(0, 0, dp(12), 0);
        bar.addView(browserTitle, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        pane.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(52)));

        browserProgress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        browserProgress.setMax(100);
        pane.addView(browserProgress, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(3)));

        browserView = new WebView(this);
        WebSettings s = browserView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportMultipleWindows(false);
        browserView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String scheme = request.getUrl().getScheme();
                if ("https".equals(scheme) || "http".equals(scheme)) {
                    return false;
                }
                if ("mailto".equals(scheme) || "tel".equals(scheme)) {
                    openExternally(request.getUrl().toString());
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (clearBrowserHistory && !"about:blank".equals(url)) {
                    clearBrowserHistory = false;
                    view.clearHistory();
                }
                browserTitle.setText(titleFor(view.getTitle(), url));
            }
        });
        browserView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                browserProgress.setProgress(newProgress);
                browserProgress.setVisibility(newProgress >= 100 ? View.INVISIBLE : View.VISIBLE);
            }
        });
        browserView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                        String mimetype, long contentLength) {
                String name = URLUtil.guessFileName(url, contentDisposition, mimetype);
                startDownload(browserStdId, url, userAgent, name);
            }
        });
        pane.addView(browserView, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        return pane;
    }

    private static String titleFor(String title, String url) {
        String host = "";
        try {
            host = Uri.parse(url).getHost();
        } catch (RuntimeException ignored) {
            // keep empty
        }
        if (host == null) {
            host = "";
        }
        if (title == null || title.isEmpty() || title.startsWith("http")) {
            return host;
        }
        return host + "  ·  " + title;
    }

    private void showBrowser(String stdId, String url) {
        browserStdId = stdId;
        clearBrowserHistory = true;
        browserTitle.setText(Uri.parse(url).getHost());
        browserPane.setVisibility(View.VISIBLE);
        browserView.loadUrl(url);
    }

    private void closeBrowser() {
        browserView.stopLoading();
        browserView.loadUrl("about:blank");
        browserPane.setVisibility(View.GONE);
        emit("browser-closed", new JSONObject());
    }

    private void openExternally(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (ActivityNotFoundException | SecurityException ignored) {
            // nothing can open it
        }
    }

    // ----------------------------------------------------------------- downloads

    private String newDocId(String stdId) {
        return stdId + "-" + System.currentTimeMillis();
    }

    private void startDownload(final String stdId, final String url, final String userAgent, final String name) {
        final String docId = newDocId(stdId);
        emit("download-start", json("docId", docId, "stdId", stdId, "name", name));
        io.execute(new Runnable() {
            @Override
            public void run() {
                File tmp = new File(docsDir, docId + ".part");
                HttpURLConnection c = null;
                try {
                    String u = url;
                    int hops = 0;
                    while (true) {
                        URL x = new URL(u);
                        if (!"https".equals(x.getProtocol())) {
                            throw new IOException("not-https");
                        }
                        c = (HttpURLConnection) x.openConnection();
                        c.setInstanceFollowRedirects(false);
                        c.setConnectTimeout(20000);
                        c.setReadTimeout(40000);
                        if (userAgent != null) {
                            c.setRequestProperty("User-Agent", userAgent);
                        }
                        c.setRequestProperty("Accept", "application/pdf,*/*;q=0.8");
                        String cookies = CookieManager.getInstance().getCookie(u);
                        if (cookies != null) {
                            c.setRequestProperty("Cookie", cookies);
                        }
                        int code = c.getResponseCode();
                        if (code >= 300 && code < 400) {
                            String loc = c.getHeaderField("Location");
                            c.disconnect();
                            c = null;
                            if (loc == null || ++hops > 6) {
                                throw new IOException("redirect");
                            }
                            u = new URL(x, loc).toString();
                            continue;
                        }
                        if (code != 200) {
                            throw new IOException("http-" + code);
                        }
                        break;
                    }
                    long total = -1;
                    try {
                        String len = c.getHeaderField("Content-Length");
                        if (len != null) {
                            total = Long.parseLong(len.trim());
                        }
                    } catch (NumberFormatException ignored) {
                        // unknown length
                    }
                    InputStream in = c.getInputStream();
                    try {
                        copyPdf(in, tmp, docId, total);
                    } finally {
                        in.close();
                    }
                    commitDoc(tmp, docId, stdId, name);
                } catch (Exception e) {
                    //noinspection ResultOfMethodCallIgnored
                    tmp.delete();
                    emit("download-error", json("docId", docId, "stdId", stdId, "name", name,
                            "message", String.valueOf(e.getMessage())));
                } finally {
                    if (c != null) {
                        c.disconnect();
                    }
                }
            }
        });
    }

    /** Copies a stream to a file, refusing anything that does not start like a PDF. */
    private void copyPdf(InputStream in, File tmp, String docId, long total) throws IOException {
        OutputStream out = new FileOutputStream(tmp);
        try {
            byte[] buf = new byte[64 * 1024];
            long got = 0;
            long lastTick = 0;
            boolean checked = false;
            int n;
            while ((n = in.read(buf)) != -1) {
                if (!checked && n > 0) {
                    // read until at least 5 bytes are available for the signature check
                    int have = n;
                    while (have < 1024) {
                        int more = in.read(buf, have, buf.length - have);
                        if (more == -1) {
                            break;
                        }
                        have += more;
                    }
                    n = have;
                    if (!looksLikePdf(buf, n)) {
                        throw new IOException("not-pdf");
                    }
                    checked = true;
                }
                out.write(buf, 0, n);
                got += n;
                if (got > MAX_BYTES) {
                    throw new IOException("too-large");
                }
                long now = System.currentTimeMillis();
                if (now - lastTick > 300) {
                    lastTick = now;
                    JSONObject p = json("docId", docId);
                    try {
                        p.put("got", got);
                        p.put("total", total);
                    } catch (Exception ignored) {
                        // cannot happen
                    }
                    emit("download-progress", p);
                }
            }
            if (!checked) {
                throw new IOException("empty");
            }
        } finally {
            out.close();
        }
    }

    private static boolean looksLikePdf(byte[] b, int n) {
        int limit = Math.min(n, 1024) - 4;
        for (int i = 0; i < limit; i++) {
            if (b[i] == '%' && b[i + 1] == 'P' && b[i + 2] == 'D' && b[i + 3] == 'F' && b[i + 4] == '-') {
                return true;
            }
        }
        return false;
    }

    private void commitDoc(File tmp, String docId, String stdId, String name) throws IOException {
        File dst = new File(docsDir, docId + ".pdf");
        if (!tmp.renameTo(dst)) {
            throw new IOException("rename");
        }
        JSONObject p = json("docId", docId, "stdId", stdId, "name", name);
        try {
            p.put("size", dst.length());
        } catch (Exception ignored) {
            // cannot happen
        }
        emit("download-done", p);
    }

    private void cleanPartials() {
        File[] files = docsDir.listFiles();
        if (files == null) {
            return;
        }
        for (File f : files) {
            if (f.getName().endsWith(".part")) {
                //noinspection ResultOfMethodCallIgnored
                f.delete();
            }
        }
    }

    // -------------------------------------------------------------------- import

    @SuppressWarnings("deprecation")
    private void startImport(String stdId) {
        importStdId = stdId;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("application/pdf");
        try {
            startActivityForResult(i, REQ_IMPORT);
        } catch (ActivityNotFoundException e) {
            emit("download-error", json("docId", "", "stdId", stdId, "name", "", "message", "no-picker"));
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_IMPORT || resultCode != RESULT_OK || data == null || data.getData() == null) {
            return;
        }
        final Uri uri = data.getData();
        final String stdId = importStdId;
        final String docId = newDocId(stdId);
        final String name = displayName(uri);
        emit("download-start", json("docId", docId, "stdId", stdId, "name", name));
        io.execute(new Runnable() {
            @Override
            public void run() {
                File tmp = new File(docsDir, docId + ".part");
                try {
                    InputStream in = getContentResolver().openInputStream(uri);
                    if (in == null) {
                        throw new IOException("unreadable");
                    }
                    try {
                        copyPdf(in, tmp, docId, -1);
                    } finally {
                        in.close();
                    }
                    commitDoc(tmp, docId, stdId, name);
                } catch (Exception e) {
                    //noinspection ResultOfMethodCallIgnored
                    tmp.delete();
                    emit("download-error", json("docId", docId, "stdId", stdId, "name", name,
                            "message", String.valueOf(e.getMessage())));
                }
            }
        });
    }

    private String displayName(Uri uri) {
        String name = null;
        Cursor c = null;
        try {
            c = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null);
            if (c != null && c.moveToFirst()) {
                name = c.getString(0);
            }
        } catch (RuntimeException ignored) {
            // fall through to a generic name
        } finally {
            if (c != null) {
                c.close();
            }
        }
        return name == null || name.isEmpty() ? "document.pdf" : name;
    }

    // -------------------------------------------------------------------- bridge

    private static JSONObject json(String... kv) {
        JSONObject o = new JSONObject();
        try {
            for (int i = 0; i + 1 < kv.length; i += 2) {
                o.put(kv[i], kv[i + 1]);
            }
        } catch (Exception ignored) {
            // string values only; cannot fail
        }
        return o;
    }

    private void emit(final String event, final JSONObject payload) {
        main.post(new Runnable() {
            @Override
            public void run() {
                if (appView == null) {
                    return;
                }
                appView.evaluateJavascript("window.__native&&window.__native("
                        + JSONObject.quote(event) + "," + payload.toString() + ")", null);
            }
        });
    }

    private static boolean isHttps(String url) {
        return url != null && url.startsWith("https://") && url.length() < 2000;
    }

    private final class Bridge {

        @JavascriptInterface
        public void openBrowser(final String stdId, final String url) {
            if (stdId == null || !STD_ID.matcher(stdId).matches() || !isHttps(url)) {
                return;
            }
            main.post(new Runnable() {
                @Override
                public void run() {
                    showBrowser(stdId, url);
                }
            });
        }

        /** Saves a PDF from a known publisher address straight into the library. */
        @JavascriptInterface
        public void downloadPdf(final String stdId, final String url) {
            if (stdId == null || !STD_ID.matcher(stdId).matches() || !isHttps(url)) {
                return;
            }
            main.post(new Runnable() {
                @Override
                public void run() {
                    String ua = appView.getSettings().getUserAgentString();
                    startDownload(stdId, url, ua, URLUtil.guessFileName(url, null, "application/pdf"));
                }
            });
        }

        @JavascriptInterface
        public void importPdf(final String stdId) {
            if (stdId == null || !STD_ID.matcher(stdId).matches()) {
                return;
            }
            main.post(new Runnable() {
                @Override
                public void run() {
                    startImport(stdId);
                }
            });
        }

        @JavascriptInterface
        public void openExternal(final String url) {
            if (!isHttps(url)) {
                return;
            }
            main.post(new Runnable() {
                @Override
                public void run() {
                    openExternally(url);
                }
            });
        }

        @JavascriptInterface
        public String listDocs() {
            JSONArray arr = new JSONArray();
            File[] files = docsDir.listFiles();
            if (files != null) {
                for (File f : files) {
                    String n = f.getName();
                    if (DOC_FILE.matcher(n).matches()) {
                        try {
                            JSONObject o = new JSONObject();
                            o.put("id", n.substring(0, n.length() - 4));
                            o.put("size", f.length());
                            arr.put(o);
                        } catch (Exception ignored) {
                            // skip
                        }
                    }
                }
            }
            return arr.toString();
        }

        @JavascriptInterface
        public boolean deleteDoc(String docId) {
            if (docId == null || !DOC_ID.matcher(docId).matches()) {
                return false;
            }
            File f = new File(docsDir, docId + ".pdf");
            return !f.exists() || f.delete();
        }

        @JavascriptInterface
        public String version() {
            return "0.1.1";
        }
    }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v,
                getResources().getDisplayMetrics()));
    }
}
