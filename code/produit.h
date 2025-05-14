
#ifndef PRODUIT_H
#define PRODUIT_H

#include<iostream>
#include<string>
#include<vector>

using namespace std;

/// 
/// class produit

class produit
{
public:
  // Constructors/Destructors  



  /// 
  /// Empty Constructor
  produit();

  /// 
  /// Empty Destructor
  virtual ~produit();

private:
  // Private attributes  


  // id du produit  
  int id;
  // le nom du produit  
  string nom;
  string description;
  double prix;
  int quantite;
  string categorie;

  // Public attribute accessor methods  



  /// 
  /// Set the value of id
  /// id du produit
  /// @param value the new value of id
  void setId(int value)
  {
    id = value;
  }

  /// 
  /// Get the value of id
  /// id du produit
  /// @return the value of id
  int getId()
  {
    return id;
  }

  /// 
  /// Set the value of nom
  /// le nom du produit
  /// @param value the new value of nom
  void setNom(string value)
  {
    nom = value;
  }

  /// 
  /// Get the value of nom
  /// le nom du produit
  /// @return the value of nom
  string getNom()
  {
    return nom;
  }

  /// 
  /// Set the value of description
  /// @param value the new value of description
  void setDescription(string value)
  {
    description = value;
  }

  /// 
  /// Get the value of description
  /// @return the value of description
  string getDescription()
  {
    return description;
  }

  /// 
  /// Set the value of prix
  /// @param value the new value of prix
  void setPrix(double value)
  {
    prix = value;
  }

  /// 
  /// Get the value of prix
  /// @return the value of prix
  double getPrix()
  {
    return prix;
  }

  /// 
  /// Set the value of quantite
  /// @param value the new value of quantite
  void setQuantite(int value)
  {
    quantite = value;
  }

  /// 
  /// Get the value of quantite
  /// @return the value of quantite
  int getQuantite()
  {
    return quantite;
  }

  /// 
  /// Set the value of categorie
  /// @param value the new value of categorie
  void setCategorie(string value)
  {
    categorie = value;
  }

  /// 
  /// Get the value of categorie
  /// @return the value of categorie
  string getCategorie()
  {
    return categorie;
  }

  void initAttributes();

};

#endif // PRODUIT_H
