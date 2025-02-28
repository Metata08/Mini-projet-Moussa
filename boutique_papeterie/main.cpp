#include <QApplication>
#include "interface/loginwindow.h"

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);

    // Affichage de la fenêtre de connexion au démarrage
    LoginWindow loginWindow;
    loginWindow.show();

    //Affichage de la page d'accueil
    /*MainWindow mainWindow;
    mainWindow.show();*/

    return app.exec();
}
