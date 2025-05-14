#include "DatabaseManager.h"

DatabaseManager& DatabaseManager::instance() {
    static DatabaseManager instance;
    return instance;
}

bool DatabaseManager::connect(const QString& path) {
    db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(path);
    if (!db.open()) {
        qDebug() << "Erreur de connexion à la base de données:" << db.lastError().text();
        return false;
    }
    return true;
}

QSqlQuery DatabaseManager::executeQuery(const QString& query) {
    QSqlQuery q;
    if (!q.exec(query)) {
        qDebug() << "Erreur lors de l'exécution de la requête:" << q.lastError().text();
    }
    return q;
}