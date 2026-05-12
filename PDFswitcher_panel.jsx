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

// Dateiname dekodieren
function decodeName(filePath) {
    try { return decodeURIComponent(File(filePath).name); }
    catch (e) { return File(filePath).name; }
}

// Gesamtseitenzahl via Spotlight
function getTotalPages(filePath) {
    try {
        var path = File(filePath).fsName;
        var script = 'do shell script "mdls -name kMDItemNumberOfPages \'' + path + '\'"';
        var result = app.doScript(script, ScriptLanguage.APPLESCRIPT_LANGUAGE);
        var match = result.match(new RegExp("=\\s*(\\d+)"));
        return match ? parseInt(match[1], 10) : null;
    } catch (e) { return null; }
}

// Gesamtseitenanzeige aktualisieren
function updateTotalLabel() {
    totalLabel.text = totalPages ? ("/ " + totalPages) : "";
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
    fileLabel.text = decodeName(r.graphic.itemLink.filePath);
    pageInput.text = String(r.graphic.pdfAttributes.pageNumber);
    updateTotalLabel();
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
        var newGraphic = r.sel.allGraphics[0];
        pageInput.text = String(newGraphic.pdfAttributes.pageNumber);
        fileLabel.text = decodeName(newGraphic.itemLink.filePath);
    } catch (e) {
        fileLabel.text = "Fehler: " + e.message;
    }
}

// Seite umschalten
function switchPage(direction) {
    var r = getPDF();
    if (!r) return;
    goToPage(r.graphic.pdfAttributes.pageNumber + direction);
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
    totalPages = getTotalPages(initial.graphic.itemLink.filePath);
    refresh();
    w.center();
    w.show();
}
