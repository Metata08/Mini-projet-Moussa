#include "loginWindow.h"
#include <QVBoxLayout>
#include <QLabel>
#include <QMessageBox>

LoginWindow::LoginWindow(QWidget *parent) : QWidget(parent) {
    setWindowTitle("Connexion");
    setFixedSize(600, 500);

    setStyleSheet(R"(
        QLabel{font-size : 18px;}
        QPushButton{
            font-size : 18px;
            background-color : green;
            border-radius : 5px;
            height: 35px;
        }
        QPushButton:hover{ background-color: #006400; color : white;}
        QLineEdit{
            font-size : 18px;
            height: 35px;
            border-radius : 5px;
            margin-bottom : 30px;
        }
    )");

    QLabel *nomUtilisateurLabel = new QLabel("Nom d'utilisateur :", this);
    nomUtilisateurInput = new QLineEdit(this);

    QLabel *passwordLabel = new QLabel("Mot de passe :", this);
    passwordInput = new QLineEdit(this);
    passwordInput->setEchoMode(QLineEdit::Password);

    QPushButton *loginButton = new QPushButton("Se connecter", this);

    QVBoxLayout *formLayout = new QVBoxLayout();
    formLayout->addWidget(nomUtilisateurLabel);
    formLayout->addWidget(nomUtilisateurInput);
    formLayout->addWidget(passwordLabel);
    formLayout->addWidget(passwordInput);
    formLayout->addWidget(loginButton);
    formLayout->setAlignment(Qt::AlignCenter);

    // Layout horizontal pour centrer le formulaire dans la fenêtre
    QHBoxLayout *mainLayout = new QHBoxLayout(this);
    QSpacerItem *leftSpacer = new QSpacerItem(70, 0, QSizePolicy::Fixed, QSizePolicy::Minimum);
    QSpacerItem *rightSpacer = new QSpacerItem(70, 0, QSizePolicy::Fixed, QSizePolicy::Minimum);

    mainLayout->addItem(leftSpacer);
    mainLayout->addLayout(formLayout);
    mainLayout->addItem(rightSpacer);
    setLayout(mainLayout);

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
