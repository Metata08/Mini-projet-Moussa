#ifndef VENTESWINDOW_H
#define VENTESWINDOW_H

#include <QMainWindow>
#include <QWidget>
#include <QHBoxLayout>
#include <QVBoxLayout>
#include <QLineEdit>
#include <QTableWidget>
#include <QLabel>
#include <QPushButton>
#include <QListWidget>
#include <QMessageBox>

class VentesWindow: public QMainWindow {
    Q_OBJECT

public:
    explicit VentesWindow(QMainWindow *parent = nullptr);

private slots:
    void ajouterVente();
    void supprimerVente();

private:
    QTableWidget *ventesTable;
};

#endif // VENTESWINDOW_H
