const rout = [
    "/",
    "/index.html",
    "/learn.html",
    "/train.html",
    "/speed-test.html",
    "/status.html",
    "/settings.html",
    "/404.html"
];

const thispage = window.location.pathname;

if (!rout.includes(thispage)) {
    if (!thispage.endsWith("/404.html")) {
        window.location.replace("/404.html")
    }
}