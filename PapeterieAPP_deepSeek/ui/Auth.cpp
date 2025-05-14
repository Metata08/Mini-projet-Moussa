#include "User.h"
#include <QCryptographicHash>

QString User::hashPassword(const QString& password) {
    return QCryptographicHash::hash(password.toUtf8(), QCryptographicHash::Sha256).toHex();
}

bool User::authenticate(const QString& username, const QString& password) {
    QSqlQuery query;
    query.prepare("SELECT password, role FROM Users WHERE username = :username");
    query.bindValue(":username", username);
    if (query.exec() && query.next()) {
        QString storedHash = query.value(0).toString();
        QString inputHash = hashPassword(password);
        return (storedHash == inputHash);
    }
    return false;
}