#include <QSqlDatabase>
#include <QSqlQuery>
#include <QDebug>

class DatabaseManager {
public:
    static DatabaseManager& instance();
    bool connect(const QString& path);
    QSqlQuery executeQuery(const QString& query);

private:
    DatabaseManager() = default;
    QSqlDatabase db;
};