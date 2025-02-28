#include "mainwindow.h"
#include "interface/gestionutilisateurwindow.h"
#include "interface/venteswindow.h"
//#include "interface/raportsWindow.h"
#include <QVBoxLayout>
#include <QWidget>
#include <QIcon>
#include <QHeaderView>

MainWindow::MainWindow(QWidget *parent) : QMainWindow(parent) {
    // Configurer la fenêtre principale
    setWindowTitle("Dashboard - Gestion des Produits");
    setGeometry(0, 0, 1000, 700);

    // ** Style global CSS **
    QString style = R"(
            QMainWindow {
                background-color: #f4f5f7;
            }
            QPushButton {
                background-color: #004d99;
                color: white;
                border-radius: 5px;
                padding: 10px;
                font-size : 18px;
                font-weight: bold;
            }
            QPushButton:hover {
                background-color: #003366;
            }
            QLabel {
                font-size: 18px;
                font-weight: bold;
            }
            QTableWidget {
                background-color: white;
                border: 1px solid #ddd;
            }
            QDialog {
                width : 100px;
            }
        )";
    setStyleSheet(style);

    QString style1 = R"(
        QPushButton:hover {
            background-color: #dcdcdc;
            font-weight: bold;
            color : black;
        }
        QPushButton:checked {
            background-color: white;
            color: black;
            font-weight: bold;
        }
    )";
    QString deconnStyle = R"(
        QPushButton{background-color : red; font-weight: bold;}
        QPushButton:checked {
            background-color: white;
            color: black;
            font-weight: bold;
        }
    )";



    // ** Widget principal central **
    QWidget *centralWidget = new QWidget(this);
    QHBoxLayout *mainLayout = new QHBoxLayout(centralWidget);

    // ** Menu latéral gauche **
    QVBoxLayout *menuLayout = new QVBoxLayout();
    QWidget *menuWidget = new QWidget();
    menuWidget->setFixedWidth(200);
    menuWidget->setLayout(menuLayout);
    menuWidget->setStyleSheet("background-color: #004d99; color: white; font-size : 18px");

    // Ajouter des options au menu latéral
    QPushButton *dashboardBtn = new QPushButton("Tableau de bord");
    QPushButton *btnStock = new QPushButton("Gestion des stocks");
    QPushButton *btnVentes = new QPushButton("Gestion des ventes");
    QPushButton *btnClients = new QPushButton("Gestion des clients");
    QPushButton *btnRapport = new QPushButton("Rapports");
    QPushButton *paramBtn = new QPushButton("Paramètres");
    QPushButton *deconnBtn = new QPushButton("Déconnexion");

        // Créer un groupe de boutons pour le menu latéral
    QButtonGroup *menuGroup = new QButtonGroup(this);
    menuGroup->setExclusive(true); // Un seul bouton actif à la fois

    // Ajouter les boutons au groupe
    menuGroup->addButton(dashboardBtn);
    menuGroup->addButton(btnStock);
    menuGroup->addButton(btnVentes);
    menuGroup->addButton(btnClients);
    menuGroup->addButton(btnRapport);
    menuGroup->addButton(paramBtn);
    menuGroup->addButton(deconnBtn);

    // Activer le mode "checkable" pour chaque bouton
    dashboardBtn->setCheckable(true);
    btnStock->setCheckable(true);
    btnVentes->setCheckable(true);
    btnClients->setCheckable(true);
    btnRapport->setCheckable(true);
    paramBtn->setCheckable(true);
    deconnBtn->setCheckable(true);


    dashboardBtn->setStyleSheet(style1);
    btnStock->setStyleSheet(style1);
    btnVentes->setStyleSheet(style1);
    btnClients->setStyleSheet(style1);
    btnRapport->setStyleSheet(style1);
    paramBtn->setStyleSheet(style1);
    deconnBtn->setStyleSheet(deconnStyle);

    // Ajouter les boutons au menu
    menuLayout->addWidget(dashboardBtn);
    menuLayout->addWidget(btnStock);
    menuLayout->addWidget(btnVentes);
    menuLayout->addWidget(btnClients);
    menuLayout->addWidget(btnRapport);
    menuLayout->addWidget(paramBtn);
    menuLayout->addStretch();
    menuLayout->addWidget(deconnBtn);

    QStackedWidget *stackedWidget = new QStackedWidget(this);

    // Page 1 : Gestion des produits (page actuelle)
    QWidget *pageProduit = new QWidget();
    QVBoxLayout *produitLayout = new QVBoxLayout(pageProduit);

    QLabel *headerLabel = new QLabel("Gestion des Produits");
    headerLabel->setAlignment(Qt::AlignCenter);
    produitLayout->addWidget(headerLabel);

    // Table pour afficher les produits
    tableProduit = new QTableWidget(0, 4, this);  // 0 lignes, 4 colonnes
    tableProduit->setHorizontalHeaderLabels({"Nom", "Catégorie", "Quantité", "Prix"});
    tableProduit->horizontalHeader()->setStretchLastSection(true);
    tableProduit->horizontalHeader()->setSectionResizeMode(QHeaderView::Stretch);
    produitLayout->addWidget(tableProduit);

    // Boutons d'actions (Ajout, Modification, Suppression)
    QHBoxLayout *buttonLayout = new QHBoxLayout();

    QPushButton *bntAjouter = new QPushButton("Ajouter un produit");
    QPushButton *bntModifier = new QPushButton("Modifier un produit");
    QPushButton *bntSupprimer = new QPushButton("Supprimer un produit");

    buttonLayout->addWidget(bntAjouter);
    buttonLayout->addWidget(bntModifier);
    buttonLayout->addWidget(bntSupprimer);

    bntAjouter->setStyleSheet(R"(
        QPushButton:hover{background-color : green;}
    )");

    bntSupprimer->setStyleSheet(R"(
        QPushButton:hover{background-color : red;}
    )");

    bntModifier->setStyleSheet(R"(
        QPushButton:hover{background-color : orange;}
    )");


    produitLayout->addLayout(buttonLayout);

    // Ajout de la page de gestion des produits au stackedWidget
    stackedWidget->addWidget(pageProduit);

    // Page 2 : Gestion des clients
    GestionUtilisateurWindow *pageClient = new GestionUtilisateurWindow();
    stackedWidget->addWidget(pageClient);

    // Page 3 : Gestion des ventes
    VentesWindow *pageVentes = new VentesWindow();
    stackedWidget->addWidget(pageVentes);

    // Page 4 : Rapports
    RaportsWindow *pageRapports = new RaportsWindow();
    stackedWidget->addWidget(pageRapports);

    // Page 5 : Gestion des stocks
    gestionStockwindow *pageStock = new gestionStockwindow();
    stackedWidget->addWidget(pageStock);

    // Ajout du menu latéral et la zone principale au layout principal
    mainLayout->addWidget(menuWidget); // Menu à gauche
    mainLayout->addWidget(stackedWidget); // Contenu à droite (stackedWidget)

    // Connection des boutons d'action
    connect(bntAjouter, &QPushButton::clicked, this, &MainWindow::ajouterProduit);
    connect(bntSupprimer, &QPushButton::clicked, this, &MainWindow::supprimerProduit);
    connect(bntModifier, &QPushButton::clicked, this, &MainWindow::modifierProduit);
    connect(deconnBtn, &QPushButton::clicked, this, &MainWindow::deconnexion);

    // Connection des boutons du menu pour changer de page
    connect(dashboardBtn, &QPushButton::clicked, [stackedWidget]() {
        stackedWidget->setCurrentIndex(0);
    });
    connect(btnClients, &QPushButton::clicked, [stackedWidget]() {
        stackedWidget->setCurrentIndex(1);
    });
    connect(btnVentes, &QPushButton::clicked, [stackedWidget]() {
        stackedWidget->setCurrentIndex(2);
    });
    connect(btnRapport, &QPushButton::clicked, [stackedWidget]() {
        stackedWidget->setCurrentIndex(3);
    });
    connect(btnStock, &QPushButton::clicked, [stackedWidget]() {
        stackedWidget->setCurrentIndex(4);
    });

    // Définition du widget central
    setCentralWidget(centralWidget);
}

void MainWindow::ajouterProduit() {
    // ** Fenêtre pour ajouter un produit **
    QDialog dialog(this);
    dialog.setWindowTitle("Ajouter un produit");
    dialog.setModal(true);

    QVBoxLayout *layout = new QVBoxLayout(&dialog);

    // Champs du formulaire
    QLineEdit *name = new QLineEdit();
    name->setPlaceholderText("Nom du produit");

    QComboBox *category = new QComboBox();
    category->addItems({"Électronique", "Alimentation", "Vêtements", "Autres"});

    QLineEdit *quantity = new QLineEdit();
    quantity->setPlaceholderText("Quantité");
    quantity->setValidator(new QIntValidator(0, 1000000, this)); // Validation pour les entiers

    QLineEdit *price = new QLineEdit();
    price->setPlaceholderText("Prix unitaire");
    price->setValidator(new QDoubleValidator(0, 1000000, 2, this)); // Validation pour les décimaux

    // Boutons
    QPushButton *BtnEnregistrer = new QPushButton("Enregistrer");
    QPushButton *BtnAnnuler = new QPushButton("Annuler");

    // Ajouter les widgets au layout
    layout->addWidget(new QLabel("Nom du produit :"));
    layout->addWidget(name);
    layout->addWidget(new QLabel("Catégorie :"));
    layout->addWidget(category);
    layout->addWidget(new QLabel("Quantité :"));
    layout->addWidget(quantity);
    layout->addWidget(new QLabel("Prix unitaire :"));
    layout->addWidget(price);

    QHBoxLayout *buttonLayout = new QHBoxLayout();
    buttonLayout->addWidget(BtnEnregistrer);
    buttonLayout->addWidget(BtnAnnuler);
    layout->addLayout(buttonLayout);

    // Connecter le bouton Annuler pour fermer la boîte de dialogue
    connect(BtnAnnuler, &QPushButton::clicked, &dialog, &QDialog::reject);

    // Connection du bouton Enregistrer pour valider et ajouter au tableau
    connect(BtnEnregistrer, &QPushButton::clicked, [&]() {
        // Validation des champs
        if (name->text().isEmpty() || quantity->text().isEmpty() || price->text().isEmpty()) {
            QMessageBox::warning(&dialog, "Erreur", "Veuillez remplir tous les champs obligatoires.");
            return;
        }

        // Conversion des valeurs
        QString productName = name->text();
        QString productCategory = category->currentText();
        int productQuantity = quantity->text().toInt();
        double productPrice = price->text().toDouble();

        // Ajouter une ligne au tableau
        int row = tableProduit->rowCount();
        tableProduit->insertRow(row);
        tableProduit->setItem(row, 0, new QTableWidgetItem(QString::number(row + 1))); // ID
        tableProduit->setItem(row, 1, new QTableWidgetItem(productName)); // Nom
        tableProduit->setItem(row, 2, new QTableWidgetItem(productCategory)); // Catégorie
        tableProduit->setItem(row, 3, new QTableWidgetItem(QString::number(productQuantity))); // Quantité
        tableProduit->setItem(row, 4, new QTableWidgetItem(QString::number(productPrice, 'f', 2))); // Prix

        // Fermer la boîte de dialogue après l'enregistrement
        dialog.accept();
    });

    // Afficher la boîte de dialogue
    dialog.exec();
}


void MainWindow::supprimerProduit() {
    int row = tableProduit->currentRow();
    if (row == -1) {
        QMessageBox::warning(this, "Erreur", "Veuillez sélectionner un produit à supprimer.");
        return;
    }
    tableProduit->removeRow(row);
}

void MainWindow::modifierProduit() {
    int row = tableProduit->currentRow();
    if (row == -1) {
        QMessageBox::warning(this, "Erreur", "Veuillez sélectionner un produit à modifier.");
        return;
    }
}

void MainWindow::deconnexion(){
    LoginWindow *deconn = new LoginWindow();
    deconn->show();
    this->close();
}
