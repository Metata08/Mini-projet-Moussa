#ifndef GESTIONSTOCKWINDOW_H
#define GESTIONSTOCKWINDOW_H

#include <QMainWindow>
#include <QWidget>
#include <QTableWidget>
#include <QPushButton>
#include <QVBoxLayout>
#include <QHeaderView>
#include <QToolBar>
#include <QLineEdit>
#include <QLabel>
#include <QDialog>
#include <QComboBox>
#include <QMessageBox>
#include <QFileDialog>

extern QTableWidget *tableStock;  // Tableau des stocks

class gestionStockwindow : public QMainWindow
{
    Q_OBJECT
public:
    explicit gestionStockwindow(QMainWindow *parent = nullptr);

private slots:
    void ouvrirAjouterProduit();
private:

};

#endif // GESTIONSTOCKWINDOW_H
