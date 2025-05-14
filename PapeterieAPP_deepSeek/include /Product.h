#include <QString>

class Product {
public:
    Product(int id, const QString& name, const QString& description, double price, int quantity, const QString& category);
    
    // CRUD
    static bool createProduct(const Product& product);
    static Product getProductById(int id);
    static bool updateProduct(const Product& product);
    static bool deleteProduct(int id);

private:
    int id;
    QString name;
    QString description;
    double price;
    int quantity;
    QString category;
};