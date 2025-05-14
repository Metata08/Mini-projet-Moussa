#include "Product.h"
#include "DatabaseManager.h"

Product::Product(int id, const QString& name, const QString& description, double price, int quantity, const QString& category)
    : id(id), name(name), description(description), price(price), quantity(quantity), category(category) {}

bool Product::createProduct(const Product& product) {
    QSqlQuery query;
    query.prepare("INSERT INTO Products (name, description, price, quantity, category) "
                  "VALUES (:name, :description, :price, :quantity, :category)");
    query.bindValue(":name", product.name);
    query.bindValue(":description", product.description);
    query.bindValue(":price", product.price);
    query.bindValue(":quantity", product.quantity);
    query.bindValue(":category", product.category);
    return query.exec();
}