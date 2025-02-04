#ifndef RAPORTSWINDOW_H
#define RAPORTSWINDOW_H

#include <QMainWindow>
#include <QtCharts>
#include <QVBoxLayout>
#include <QPushButton>
#include <QComboBox>
#include <QDateEdit>
#include <QLabel>
#include <QTableWidget>
#include <QFileDialog>
#include <QMessageBox>

class RaportsWindow : public QMainWindow {
    Q_OBJECT

public:
    explicit RaportsWindow(QMainWindow *parent = nullptr);

private slots:
    QChartView* creationGrapheSecteur(const QString &title);
    QChartView* creationGrapheBarre(const QString &title);
private:
};

#endif // RAPORTSWINDOW_H

