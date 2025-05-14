#include "mainwindow.h"
#include "ui_mainwindow.h"
#include "Product.h"

MainWindow::MainWindow(QWidget *parent) : QMainWindow(parent), ui(new Ui::MainWindow) {
    ui->setupUi(this);
    loadProductsTable();
}

void MainWindow::loadProductsTable() {
    QSqlQuery query = DatabaseManager::instance().executeQuery("SELECT * FROM Products");
    ui->tableProducts->setRowCount(0);
    while (query.next()) {
        int row = ui->tableProducts->rowCount();
        ui->tableProducts->insertRow(row);
        ui->tableProducts->setItem(row, 0, new QTableWidgetItem(query.value("name").toString()));
        ui->tableProducts->setItem(row, 1, new QTableWidgetItem(query.value("price").toString()));
    }
}