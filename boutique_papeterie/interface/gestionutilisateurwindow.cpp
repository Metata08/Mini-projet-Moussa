#include "gestionutilisateurwindow.h"

GestionUtilisateurWindow::GestionUtilisateurWindow(QWidget *parent) : QWidget(parent){
    setWindowTitle("Gestion des utilisateurs");
    resize(700, 500);

    tableUtilisateur = new QTableWidget(this);

    //nombre de colonne de la table
    tableUtilisateur->setColumnCount(6);

    //entete table
    tableUtilisateur->setHorizontalHeaderLabels({"ID", "NOM", "PRENOM", "EMAIL", "TELEPHONE", "HISTORIQUE ACHAT"});
    tableUtilisateur->horizontalHeader()->setStretchLastSection(true);

    //ajout de la table dans l'interface
    QVBoxLayout *layout = new QVBoxLayout(this);
    layout->addWidget(tableUtilisateur);
}

void GestionUtilisateurWindow::ajouterUtilisateur(){

}

void GestionUtilisateurWindow::modifierUtilisateur(){

}

void GestionUtilisateurWindow::supprimerUtilisateur(){

}

