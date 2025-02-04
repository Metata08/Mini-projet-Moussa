#include "venteswindow.h"

#include <QVBoxLayout>
#include <QHeaderView>
#include <QInputDialog>
#include <QMessageBox>

VentesWindow::VentesWindow(QMainWindow *parent) : QMainWindow(parent) {
    this->setWindowTitle("Gestion des ventes");
    this->resize(800, 600);


// ** Layout principal **
        QWidget *centralWidget = new QWidget(this);
        QHBoxLayout *sectionPrincipale = new QHBoxLayout(centralWidget);

        // ** Section gauche : Liste des produits **
        QVBoxLayout *sectionGauche = new QVBoxLayout();

        // Barre de recherche
        QLineEdit *barRecherche = new QLineEdit();
        barRecherche->setPlaceholderText("Rechercher un produit par nom ou catégorie...");
        sectionGauche->addWidget(barRecherche);

        // Tableau des produits
        QTableWidget *productTable = new QTableWidget(0, 4); // 4 colonnes : Image, Nom, Prix, Stock
        productTable->setHorizontalHeaderLabels({"Nom","Catégorie", "Prix", "Stock"});
        productTable->horizontalHeader()->setStretchLastSection(true);
        productTable->setSelectionBehavior(QTableWidget::SelectRows);
        sectionGauche->addWidget(productTable);



        sectionPrincipale->addLayout(sectionGauche);

        // ** Section droite : Panier **
        QVBoxLayout *sectionDroite = new QVBoxLayout();

        QLabel *cartLabel = new QLabel("<b>Panier</b>");
        sectionDroite->addWidget(cartLabel);

        // Liste des produits dans le panier
        QListWidget *cartList = new QListWidget();
        sectionDroite->addWidget(cartList);

        // Total général
        QLabel *totalLabel = new QLabel("Total : 0 cf");
        QFont totalFont;
        totalFont.setPointSize(14);
        totalFont.setBold(true);
        totalLabel->setFont(totalFont);
        totalLabel->setAlignment(Qt::AlignRight);
        sectionDroite->addWidget(totalLabel);

        // Bouton "Finaliser la vente"
        QPushButton *BtnFinalisation = new QPushButton("Finaliser la vente");
        BtnFinalisation->setStyleSheet("background-color: #4CAF50; color: white; padding: 10px;");
        sectionDroite->addWidget(BtnFinalisation);

        sectionPrincipale->addLayout(sectionDroite);
        setCentralWidget(centralWidget);

        // ** Connexions **
        connect(barRecherche, &QLineEdit::textChanged, [=](const QString &text) {
            // Filtrer les produits par nom ou catégorie
            for (int row = 0; row < productTable->rowCount(); row++) {
                bool match = productTable->item(row, 1)->text().contains(text, Qt::CaseInsensitive);
                productTable->setRowHidden(row, !match);
            }
        });

        connect(productTable, &QTableWidget::cellDoubleClicked, [=](int row, int column) {
            // Ajouter un produit au panier lorsqu'il est double-cliqué
            QString productName = productTable->item(row, 1)->text();
            QString productPrice = productTable->item(row, 2)->text();
            int stock = productTable->item(row, 3)->text().toInt();

            if (stock > 0) {
                // Ajouter au panier
                cartList->addItem(productName + " - " + productPrice);
                productTable->item(row, 3)->setText(QString::number(stock - 1)); // Réduire le stock

                // Mettre à jour le total
                double total = totalLabel->text().remove("Total : ").remove(" €").toDouble();
                total += productPrice.remove(" €").toDouble();
                totalLabel->setText("Total : " + QString::number(total, 'f', 2) + " €");
            } else {
                QMessageBox::warning(this, "Stock insuffisant", "Le stock de ce produit est épuisé.");
            }
        });

        connect(BtnFinalisation, &QPushButton::clicked, [=]() {
            // Finaliser la vente avec confirmation
            if (cartList->count() == 0) {
                QMessageBox::information(this, "Panier vide", "Aucun produit dans le panier.");
                return;
            }

            int reponse = QMessageBox::question(this, "Finaliser la vente",
                                                 "Êtes-vous sûr de vouloir finaliser la vente ?");
            if (reponse == QMessageBox::Yes) {
                cartList->clear();
                totalLabel->setText("Total : 0 fr");
                QMessageBox::information(this, "Vente finalisée", "La vente a été finalisée avec succès.");
            }
        }
    );
}

void VentesWindow::ajouterVente() {
    // Demande d'informations sur la nouvelle vente
    bool ok;
    QString produit = QInputDialog::getText(this, "Nouvelle vente", "Nom du produit :", QLineEdit::Normal, "", &ok);
    if (!ok || produit.isEmpty()) return;

    int quantity = QInputDialog::getInt(this, "Nouvelle vente", "Quantité :", 1, 1, 1000, 1, &ok);
    if (!ok) return;

    double price = QInputDialog::getDouble(this, "Nouvelle vente", "Prix unitaire :", 0.0, 0.0, 10000.0, 2, &ok);
    if (!ok) return;

    int row = ventesTable->rowCount();
    ventesTable->insertRow(row);
    ventesTable->setItem(row, 0, new QTableWidgetItem(QString::number(row + 1)));
    ventesTable->setItem(row, 1, new QTableWidgetItem(produit));
    ventesTable->setItem(row, 2, new QTableWidgetItem(QString::number(quantity)));
    ventesTable->setItem(row, 3, new QTableWidgetItem(QString::number(quantity * price, 'f', 2)));
}

void VentesWindow::supprimerVente() {
    // Suppression de la ligne sélectionnée
    int currentRow = ventesTable->currentRow();
    if (currentRow >= 0) {
        ventesTable->removeRow(currentRow);
    } else {
        QMessageBox::warning(this, "Erreur", "Aucune vente sélectionnée.");
    }
}
