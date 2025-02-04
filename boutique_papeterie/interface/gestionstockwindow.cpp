#include "gestionstockwindow.h"

QTableWidget *tableStock = nullptr;

gestionStockwindow::gestionStockwindow(QMainWindow *parent) : QMainWindow(parent) {

    this->setWindowTitle("Gestion des stocks");
    this->resize(700, 500);

    // ** Style global **
    QString style = R"(
        QMainWindow {
            background-color: #f4f5f7;
        }
        QPushButton {
            background-color: #004d99;
            color: white;
            border-radius: 5px;
            padding: 8px;
        }
        QPushButton:hover {
            background-color: #003366;
        }
        QLineEdit {
            padding: 5px;
            border: 1px solid #ccc;
            border-radius: 5px;
        }
        QLabel {
            font-size: 16px;
        }
    )";
    setStyleSheet(style);

    // ** Widget principal **
    QWidget *centralWidget = new QWidget(this);
    QVBoxLayout *mainLayout = new QVBoxLayout(centralWidget);

    // ** Barre d'outils **
    QToolBar *toolbar = new QToolBar(this);
    toolbar->setMovable(false);
    QPushButton *BtnAjouterProduit = new QPushButton("Ajouter un produit");
    QLineEdit *BarRecherche = new QLineEdit();
    BarRecherche->setPlaceholderText("Rechercher par nom, catégorie ou prix...");

    toolbar->addWidget(BtnAjouterProduit);
    toolbar->addSeparator();
    toolbar->addWidget(new QLabel("Recherche : "));
    toolbar->addWidget(BarRecherche);
    addToolBar(toolbar);

    // ** Tableau des stocks **
    tableStock = new QTableWidget(0, 6, this);  // 0 lignes, 6 colonnes
    tableStock->setHorizontalHeaderLabels({"ID", "Nom du produit", "Catégorie", "Quantité", "Prix", "Actions"});
    tableStock->horizontalHeader()->setSectionResizeMode(QHeaderView::Stretch);
    mainLayout->addWidget(tableStock);

    // Connecter les boutons d'outils
    connect(BtnAjouterProduit, &QPushButton::clicked, this, &gestionStockwindow::ouvrirAjouterProduit);
    /*
    connect(BarRecherche, &QLineEdit::textChanged, this, &StockManagement::filterProducts);
*/

    setCentralWidget(centralWidget);
}

void gestionStockwindow::ouvrirAjouterProduit(){
    // ** Fenêtre popup pour ajouter un produit **
    QDialog dialog(this);
    dialog.setWindowTitle("Ajouter un produit");
    dialog.setModal(true);
    QVBoxLayout *layout = new QVBoxLayout(&dialog);

    // Champs du formulaire
    QLineEdit *name = new QLineEdit();
    name->setPlaceholderText("Nom du produit");

    QLineEdit *description = new QLineEdit();
    description->setPlaceholderText("Description");

    QComboBox *categorie = new QComboBox();
    categorie->addItems({"Électronique", "Alimentation", "Vêtements", "Autres"});

    QLineEdit *quantite = new QLineEdit();
    quantite->setPlaceholderText("Quantité");

    QLineEdit *prix = new QLineEdit();
    prix->setPlaceholderText("Prix unitaire");

    // Boutons
    QPushButton *BtnEnregistrer = new QPushButton("Enregistrer");
    QPushButton *BtnAnnuler = new QPushButton("Annuler");

    // Ajouter les widgets au layout
    layout->addWidget(new QLabel("Nom du produit :"));
    layout->addWidget(name);
    layout->addWidget(new QLabel("Description :"));
    layout->addWidget(description);
    layout->addWidget(new QLabel("Catégorie :"));
    layout->addWidget(categorie);
    layout->addWidget(new QLabel("Quantité :"));
    layout->addWidget(quantite);
    layout->addWidget(new QLabel("Prix unitaire :"));
    layout->addWidget(prix);

    QHBoxLayout *buttonLayout = new QHBoxLayout();
    buttonLayout->addWidget(BtnEnregistrer);
    buttonLayout->addWidget(BtnAnnuler);
    layout->addLayout(buttonLayout);

    // Connecter les boutons
    connect(BtnEnregistrer, &QPushButton::clicked, [&]() {
    // Validation des champs
    if (name->text().isEmpty() || quantite->text().isEmpty() || prix->text().isEmpty()) {
        QMessageBox::warning(&dialog, "Erreur", "Veuillez remplir tous les champs obligatoires.");
        return;
    }
    // Ajouter le produit au tableau
    int row = tableStock->rowCount();
    tableStock->insertRow(row);
    tableStock->setItem(row, 0, new QTableWidgetItem(QString::number(row + 1))); // ID
    tableStock->setItem(row, 1, new QTableWidgetItem(name->text()));       // Nom
    tableStock->setItem(row, 2, new QTableWidgetItem(categorie->currentText())); // Catégorie
    tableStock->setItem(row, 3, new QTableWidgetItem(quantite->text()));   // Quantité
    tableStock->setItem(row, 4, new QTableWidgetItem(prix->text()));      // Prix
    // Actions
    QPushButton *editBtn = new QPushButton("Modifier");
    QPushButton *deleteBtn = new QPushButton("Supprimer");
    QWidget *actionWidget = new QWidget();
    QHBoxLayout *actionLayout = new QHBoxLayout(actionWidget);
    actionLayout->addWidget(editBtn);
    actionLayout->addWidget(deleteBtn);
    actionLayout->setContentsMargins(0, 0, 0, 0);
    tableStock->setCellWidget(row, 5, actionWidget);

    connect(deleteBtn, &QPushButton::clicked, [=]() {
        tableStock->removeRow(row);
    });
    dialog.accept();
    });

    connect(BtnAnnuler, &QPushButton::clicked, &dialog, &QDialog::reject);

    dialog.exec();
}
