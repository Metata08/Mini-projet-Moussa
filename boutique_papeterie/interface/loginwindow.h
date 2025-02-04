#ifndef LOGINWINDOW_H
#define LOGINWINDOW_H

#include <QWidget>
#include <QLineEdit>
#include <QPushButton>
#include "mainwindow.h"

class LoginWindow : public QWidget {
    Q_OBJECT

public:
    explicit LoginWindow(QWidget *parent = nullptr);

private slots:
    void formulaireConnexion();

private:
    QLineEdit *nomUtilisateurInput;
    QLineEdit *passwordInput;
};

#endif // LOGINWINDOW_H
