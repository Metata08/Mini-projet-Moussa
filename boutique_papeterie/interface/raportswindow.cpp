#include "raportswindow.h"

#include <QVBoxLayout>
#include <QDateTime>

RaportsWindow::RaportsWindow(QMainWindow *parent) : QMainWindow(parent) {
    this->setWindowTitle("Rapports");
    this->resize(800, 600);

// ** Widget central et layout principal **
        QWidget *centralWidget = new QWidget(this);
        QVBoxLayout *mainLayout = new QVBoxLayout(centralWidget);

        // ** Filtres avancés **
        QHBoxLayout *filterLayout = new QHBoxLayout();
        QLabel *dateRangeLabel = new QLabel("Plage de dates :");
        QDateEdit *dateDebut = new QDateEdit(QDate::currentDate().addMonths(-1));
        QDateEdit *dateFin = new QDateEdit(QDate::currentDate());
        dateDebut->setCalendarPopup(true);
        dateFin->setCalendarPopup(true);

        QLabel *labelCategorie = new QLabel("Catégorie :");
        QComboBox *filtreCategorie = new QComboBox();
        filtreCategorie->addItems({"Toutes", "Électronique", "Vêtements", "Alimentation"});

        QLabel *labelVendeur = new QLabel("Vendeur :");
        QComboBox *filtreVendeur = new QComboBox();
        filtreVendeur->addItems({"Tous", "Vendeur 1", "Vendeur 2", "Vendeur 3"});

        QPushButton *appliquerFiltre = new QPushButton("Appliquer");

        filterLayout->addWidget(dateRangeLabel);
        filterLayout->addWidget(dateDebut);
        filterLayout->addWidget(dateFin);
        filterLayout->addWidget(labelCategorie);
        filterLayout->addWidget(filtreCategorie);
        filterLayout->addWidget(labelVendeur);
        filterLayout->addWidget(filtreVendeur);
        filterLayout->addWidget(appliquerFiltre);

        mainLayout->addLayout(filterLayout);

        // ** Graphiques interactifs **
        QHBoxLayout *graphique = new QHBoxLayout();

        // Graphique des ventes par période
        QChartView *garphiqueVentes = creationGrapheBarre("Ventes par jour/semaine/mois");
        graphique->addWidget(garphiqueVentes);

        // Graphique des produits les plus vendus
        QChartView *graphProduitPlusVendu = creationGrapheSecteur("Produits les plus vendus");
        graphique->addWidget(graphProduitPlusVendu);

        mainLayout->addLayout(graphique);

        // ** Tableau des stocks **
        QLabel *labelStock = new QLabel("<b>État des stocks</b>");
        QTableWidget *tableStock = new QTableWidget(0, 3); // Colonnes : Produit, Catégorie, Stock
        tableStock->setHorizontalHeaderLabels({"Produit", "Catégorie", "Stock"});
        tableStock->horizontalHeader()->setStretchLastSection(true);
        tableStock->setSelectionBehavior(QTableWidget::SelectRows);

        mainLayout->addWidget(labelStock);
        mainLayout->addWidget(tableStock);

        // ** Boutons de téléchargement **
        QHBoxLayout *downloadLayout = new QHBoxLayout();
        QPushButton *exportPDF = new QPushButton("Exporter en PDF");
        QPushButton *exportExcel = new QPushButton("Exporter en Excel");
        QPushButton *exportCSV = new QPushButton("Exporter en CSV");

        downloadLayout->addWidget(exportPDF);
        downloadLayout->addWidget(exportExcel);
        downloadLayout->addWidget(exportCSV);

        mainLayout->addLayout(downloadLayout);

        setCentralWidget(centralWidget);

        // ** Connexions des boutons **
        connect(appliquerFiltre, &QPushButton::clicked, this, [=]() {
            QMessageBox::information(this, "Filtres appliqués", "Les filtres ont été appliqués.");
        });

        connect(exportPDF, &QPushButton::clicked, this, [=]() {
            QString filePath = QFileDialog::getSaveFileName(this, "Exporter en PDF", "", "PDF Files (*.pdf)");
            if (!filePath.isEmpty()) {
                QMessageBox::information(this, "Exportation réussie", "Les données ont été exportées en PDF.");
            }
        });

        connect(exportExcel, &QPushButton::clicked, this, [=]() {
            QString filePath = QFileDialog::getSaveFileName(this, "Exporter en Excel", "", "Excel Files (*.xlsx)");
            if (!filePath.isEmpty()) {
                QMessageBox::information(this, "Exportation réussie", "Les données ont été exportées en Excel.");
            }
        });

        connect(exportCSV, &QPushButton::clicked, this, [=]() {
            QString filePath = QFileDialog::getSaveFileName(this, "Exporter en CSV", "", "CSV Files (*.csv)");
            if (!filePath.isEmpty()) {
                QMessageBox::information(this, "Exportation réussie", "Les données ont été exportées en CSV.");
            }
        });
}

QChartView* RaportsWindow::creationGrapheBarre(const QString &title) {
    QBarSet *set = new QBarSet("Ventes");
    *set << 50 << 75 << 100 << 125 << 150;

    QBarSeries *series = new QBarSeries();
    series->append(set);

    QChart *chart = new QChart();
    chart->addSeries(series);
    chart->setTitle(title);
    chart->setAnimationOptions(QChart::SeriesAnimations);

    QStringList categories;
    categories << "Lundi" << "Mardi" << "Mercredi" << "Jeudi" << "Vendredi";
    QBarCategoryAxis *axeX = new QBarCategoryAxis();
    axeX->append(categories);
    chart->addAxis(axeX, Qt::AlignBottom);
    series->attachAxis(axeX);

    QValueAxis *axeY = new QValueAxis();
    axeY->setRange(0, 200);
    chart->addAxis(axeY, Qt::AlignLeft);
    series->attachAxis(axeY);

    return new QChartView(chart);
}

// ** Méthode pour créer un graphique à secteurs **
QChartView* RaportsWindow::creationGrapheSecteur(const QString &title) {
    QPieSeries *series = new QPieSeries();
    series->append("Produit A", 30);
    series->append("Produit B", 20);
    series->append("Produit C", 50);
    series->append("Produit D", 10);

    QChart *chart = new QChart();
    chart->addSeries(series);
    chart->setTitle(title);
    chart->setAnimationOptions(QChart::SeriesAnimations);

    return new QChartView(chart);
}

