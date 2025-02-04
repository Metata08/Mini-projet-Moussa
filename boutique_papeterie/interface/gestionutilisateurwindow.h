#ifndef GESTIONUTILISATEURWINDOW_H
#define GESTIONUTILISATEURWINDOW_H

#include <QWidget>
#include <QTableWidget>
#include <QPushButton>
#include <QVBoxLayout>
#include <QHeaderView>

class GestionUtilisateurWindow : public QWidget
{
    Q_OBJECT
public:
    explicit GestionUtilisateurWindow(QWidget *parent = nullptr);

private slots:
    void ajouterUtilisateur();
    void modifierUtilisateur();
    void supprimerUtilisateur();

private:
    QTableWidget *tableUtilisateur;
};

#endif // GESTIONUTILISATEURWINDOW_H
