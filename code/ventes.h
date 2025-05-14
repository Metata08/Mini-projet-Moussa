
#ifndef CLIENT_H
#define CLIENT_H

#include<iostream>
#include<string>
#include<vector>

using namespace std;



/// 
/// class client

class client
{
public:
  // Constructors/Destructors  



  /// 
  /// Empty Constructor
  client();

  /// 
  /// Empty Destructor
  virtual ~client();



  /// 
  /// le panier du client
  void creerPanier()
  {
  }


  /// 
  /// @return bool
  bool validerAchat()
  {
  }


  /// 
  /// @return bool
  bool annulerAchat()
  {
  }


  /// 
  /// le prix du panier
  /// @return double
  double prixAchat()
  {
  }


  /// 
  /// @return bool
  /// @param  produit 
  bool ajouterProduitPanier(produit produit)
  {
  }


  /// 
  void afficherPanier()
  {
  }

private:
  // Private attributes  


  int id;
  string nom;
  string email;
  nint telephone[9];
  string historique_des_achats;

  // Public attribute accessor methods  



  /// 
  /// Set the value of id
  /// @param value the new value of id
  void setId(int value)
  {
    id = value;
  }

  /// 
  /// Get the value of id
  /// @return the value of id
  int getId()
  {
    return id;
  }

  /// 
  /// Set the value of nom
  /// @param value the new value of nom
  void setNom(string value)
  {
    nom = value;
  }

  /// 
  /// Get the value of nom
  /// @return the value of nom
  string getNom()
  {
    return nom;
  }

  /// 
  /// Set the value of email
  /// @param value the new value of email
  void setEmail(string value)
  {
    email = value;
  }

  /// 
  /// Get the value of email
  /// @return the value of email
  string getEmail()
  {
    return email;
  }

  /// 
  /// Set the value of telephone
  /// @param value the new value of telephone
  void setTelephone(nint value[9])
  {
    *telephone = *value;
  }

  /// 
  /// Get the value of telephone
  /// @return the value of telephone
  nint* getTelephone()
  {
    return telephone;
  }

  /// 
  /// Set the value of historique_des_achats
  /// @param value the new value of historique_des_achats
  void setHistorique_des_achats(string value)
  {
    historique_des_achats = value;
  }

  /// 
  /// Get the value of historique_des_achats
  /// @return the value of historique_des_achats
  string getHistorique_des_achats()
  {
    return historique_des_achats;
  }

  void initAttributes();

};

#endif // CLIENT_H


#ifndef VENTES_H
#define VENTES_H

#include<iostream>
#include<string>
#include<vector>

using namespace std;



/// 
/// class ventes

class ventes
{
public:
  // Constructors/Destructors  



  /// 
  /// Empty Constructor
  ventes();

  /// 
  /// Empty Destructor
  virtual ~ventes();

private:
  // Private attributes  


  int id_vente;
  date date_vente;
  int quantite;

  // Public attribute accessor methods  



  /// 
  /// Set the value of id_vente
  /// @param value the new value of id_vente
  void setId_vente(int value)
  {
    id_vente = value;
  }

  /// 
  /// Get the value of id_vente
  /// @return the value of id_vente
  int getId_vente()
  {
    return id_vente;
  }

  /// 
  /// Set the value of date_vente
  /// @param value the new value of date_vente
  void setDate_vente(date value)
  {
    date_vente = value;
  }

  /// 
  /// Get the value of date_vente
  /// @return the value of date_vente
  date getDate_vente()
  {
    return date_vente;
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

  void initAttributes();

};

#endif // VENTES_H
