#ifndef MAINWINDOW_H
#define MAINWINDOW_H

#include "interface/gestionutilisateurwindow.h"
#include "interface/raportswindow.h"
#include "interface/raportswindow.h"
#include "interface/gestionstockwindow.h"
#include "interface/loginwindow.h"

#include <QMainWindow>
#include <QPushButton>
#include <QTableWidget>
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QLabel>
#include <QWidget>
#include <QInputDialog>
#include <QMessageBox>
#include <QStackedWidget>
#include <QButtonGroup>

class MainWindow : public QMainWindow {
    Q_OBJECT

public:
    explicit MainWindow(QWidget *parent = nullptr);
private slots:

    void ajouterProduit();
    void supprimerProduit();
    void modifierProduit();
    void deconnexion();

private:
    QTableWidget *tableProduit;  // Tableau pour afficher les produits
    QStackedWidget *stackedWidget;
};

#endif // MAINWINDOW_H
