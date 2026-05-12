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

var pageLabel = navGroup.add("statictext", undefined, "-");
pageLabel.size = [70, 22];
pageLabel.justify = "center";
pageLabel.graphics.font = ScriptUI.newFont("dialog", "BOLD", 13);

var nextBtn = navGroup.add("button", undefined, "\u25B6");
nextBtn.size = [44, 32];
nextBtn.helpTip = "Naechste Seite";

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

// Anzeige aktualisieren
function refresh() {
    var r = getPDF();
    if (!r) {
        fileLabel.text = "Kein PDF ausgewaehlt";
        pageLabel.text = "-";
        return null;
    }
    fileLabel.text = File(r.graphic.itemLink.filePath).name;
    pageLabel.text = "Seite " + r.graphic.pdfAttributes.pageNumber;
    return r;
}

// Seite umschalten
function switchPage(direction) {
    var r = refresh();
    if (!r) return;
    try {
        var cur = r.graphic.pdfAttributes.pageNumber;
        var next = cur + direction;
        if (next < 1) return;
        app.pdfPlacePreferences.pageNumber = next;
        r.sel.place(r.graphic.itemLink.filePath, false);
        var newPage = r.sel.allGraphics[0].pdfAttributes.pageNumber;
        pageLabel.text = "Seite " + newPage;
        if (newPage === cur && direction === 1) {
            fileLabel.text = "Letzte Seite erreicht";
        }
    } catch (e) {
        fileLabel.text = "Fehler: " + e.message;
    }
}

prevBtn.onClick = function () { switchPage(-1); };
nextBtn.onClick = function () { switchPage(1); };

// Nur oeffnen wenn ein PDF-Rahmen ausgewaehlt ist
if (!getPDF()) {
    alert("Bitte einen Rahmen mit eingebettetem PDF auswaehlen.");
} else {
    refresh();
    w.center();
    w.show();
}
