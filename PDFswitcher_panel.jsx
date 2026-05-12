// PDFswitcher_panel.jsx
// Panel zum Blaettern in eingebetteten PDFs
// lucdesign 2026 - https://luc.at

var w = new Window("dialog", "PDF Switcher");
w.orientation = "column";
w.alignChildren = ["fill", "top"];
w.spacing = 8;
w.margins = [14, 12, 14, 12];

var fileLabel = w.add("statictext", undefined, "Kein PDF ausgewaehlt");
fileLabel.characters = 26;
fileLabel.justify = "center";
fileLabel.alignment = ["fill", "center"];

w.add("panel").alignment = ["fill", "top"];

var navGroup = w.add("group");
navGroup.orientation = "row";
navGroup.alignment = ["center", "center"];
navGroup.spacing = 12;

var prevBtn = navGroup.add("button", undefined, "\u25C0");
prevBtn.size = [44, 32];
prevBtn.helpTip = "Vorherige Seite";

var pageInput = navGroup.add("edittext", undefined, "-");
pageInput.size = [70, 24];
pageInput.justify = "center";
pageInput.graphics.font = ScriptUI.newFont("dialog", "BOLD", 13);
pageInput.helpTip = "Seitenzahl eingeben und Enter druecken";

var totalLabel = navGroup.add("statictext", undefined, "");
totalLabel.size = [40, 22];

var nextBtn = navGroup.add("button", undefined, "\u25B6");
nextBtn.size = [44, 32];
nextBtn.helpTip = "Naechste Seite";

var totalPages = null;

// Selektion pruefen
function getPDF() {
    try {
        if (app.documents.length === 0) return null;
        var sel = app.activeDocument.selection;
        if (sel.length !== 1) return null;
        if (sel[0].contentType !== ContentType.graphicType) return null;
        var g = sel[0].allGraphics[0];
        if (!g || g.constructor.name !== "PDF") return null;
        return { sel: sel[0], graphic: g };
    } catch (e) { return null; }
}

// Gesamtseitenzahl einmalig per Probe ermitteln
function probeTotalPages(r) {
    try {
        app.pdfPlacePreferences.pageNumber = 99999;
        r.sel.place(r.graphic.itemLink.filePath, false);
        var total = r.sel.allGraphics[0].pdfAttributes.pageNumber;
        app.activeDocument.undo();
        return total;
    } catch (e) { return null; }
}

// Anzeige aktualisieren
function refresh() {
    var r = getPDF();
    if (!r) {
        fileLabel.text = "Kein PDF ausgewaehlt";
        pageInput.text = "-";
        totalLabel.text = "";
        return null;
    }
    fileLabel.text = File(r.graphic.itemLink.filePath).name;
    pageInput.text = String(r.graphic.pdfAttributes.pageNumber);
    if (totalPages) totalLabel.text = "/ " + totalPages;
    return r;
}

// Zu bestimmter Seite springen
function goToPage(page) {
    var r = getPDF();
    if (!r) return;
    try {
        if (page < 1) return;
        if (totalPages && page > totalPages) page = totalPages;
        app.pdfPlacePreferences.pageNumber = page;
        r.sel.place(r.graphic.itemLink.filePath, false);
        var newPage = r.sel.allGraphics[0].pdfAttributes.pageNumber;
        pageInput.text = String(newPage);
        if (totalPages && newPage === totalPages && page > totalPages) {
            fileLabel.text = "Letzte Seite: " + newPage;
        }
    } catch (e) {
        fileLabel.text = "Fehler: " + e.message;
    }
}

// Seite umschalten
function switchPage(direction) {
    var r = getPDF();
    if (!r) return;
    var cur = r.graphic.pdfAttributes.pageNumber;
    goToPage(cur + direction);
}

prevBtn.onClick = function () { switchPage(-1); };
nextBtn.onClick = function () { switchPage(1); };

pageInput.onEnterKey = function () {
    var page = parseInt(pageInput.text, 10);
    var r = getPDF();
    if (!r || isNaN(page) || page < 1) {
        if (r) pageInput.text = String(r.graphic.pdfAttributes.pageNumber);
        return;
    }
    goToPage(page);
};

// Nur oeffnen wenn ein PDF-Rahmen ausgewaehlt ist
var initial = getPDF();
if (!initial) {
    alert("Bitte einen Rahmen mit eingebettetem PDF auswaehlen.");
} else {
    totalPages = probeTotalPages(initial);
    refresh();
    w.center();
    w.show();
}
