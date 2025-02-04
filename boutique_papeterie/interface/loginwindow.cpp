#include "loginWindow.h"
#include <QVBoxLayout>
#include <QLabel>
#include <QMessageBox>

LoginWindow::LoginWindow(QWidget *parent) : QWidget(parent) {
    setWindowTitle("Connexion");
    resize(1000, 700);

    setStyleSheet(R"(
        QPushButton{
            font-size : 18px;
            background-color : green;
            border-radius : 5px;
            height: 35px;
        }
        QLineEdit{
            font-size : 18px;
            height: 35px;
            border-radius : 5px;
        }
    )");

    QLabel *nomUtilisateurLabel = new QLabel("Nom d'utilisateur :", this);
    nomUtilisateurInput = new QLineEdit(this);

    QLabel *passwordLabel = new QLabel("Mot de passe :", this);
    passwordInput = new QLineEdit(this);
    passwordInput->setEchoMode(QLineEdit::Password);

    QPushButton *loginButton = new QPushButton("Se connecter", this);

    QVBoxLayout *layout = new QVBoxLayout(this);
    layout->addWidget(nomUtilisateurLabel);
    layout->addWidget(nomUtilisateurInput);
    layout->addWidget(passwordLabel);
    layout->addWidget(passwordInput);
    layout->addWidget(loginButton);

    connect(loginButton, &QPushButton::clicked, this, &LoginWindow::formulaireConnexion);
}

void LoginWindow::formulaireConnexion() {
    QString nomUtilisateur = nomUtilisateurInput->text();
    QString password = passwordInput->text();

    if (nomUtilisateur == "admin" && password == "admin") {
        MainWindow *mainWindow = new MainWindow();
        mainWindow->show();
        this->close();
    } else {
        QMessageBox::warning(this, "Erreur", "Nom d'utilisateur ou mot de passe incorrect.");
    }
}
