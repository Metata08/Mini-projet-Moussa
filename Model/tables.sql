-- Database generated with pgModeler (PostgreSQL Database Modeler).
-- pgModeler version: 1.1.0-beta1
-- PostgreSQL version: 16.0
-- Project Site: pgmodeler.io
-- Model Author: ---

-- Database creation must be performed outside a multi lined SQL file. 
-- These commands were put in this file only as a convenience.
-- 
-- object: papeterie | type: DATABASE --
-- DROP DATABASE IF EXISTS papeterie;
CREATE DATABASE papeterie;
-- ddl-end --


-- object: public.produits | type: TABLE --
-- DROP TABLE IF EXISTS public.produits CASCADE;
CREATE TABLE public.produits (
	id bigserial NOT NULL,
	nom varchar(50) NOT NULL,
	description text,
	prix real NOT NULL,
	quantite integer DEFAULT 0,
	categorie text,
	CONSTRAINT ck_category CHECK (categorie in {scolaire,bureautique,informatique, art et loisir,ecolier et etudiant,bureautique ,autres}),
	CONSTRAINT produits_pk PRIMARY KEY (id)
);
-- ddl-end --
COMMENT ON TABLE public.produits IS E'la table des produits';
-- ddl-end --
COMMENT ON COLUMN public.produits.id IS E'code produit';
-- ddl-end --
COMMENT ON COLUMN public.produits.description IS E'description du produit';
-- ddl-end --
COMMENT ON COLUMN public.produits.quantite IS E'quantite du produit restant';
-- ddl-end --
ALTER TABLE public.produits OWNER TO postgres;
-- ddl-end --

-- object: public.clients | type: TABLE --
-- DROP TABLE IF EXISTS public.clients CASCADE;
CREATE TABLE public.clients (
	id bigserial NOT NULL,
	nom varchar NOT NULL,
	email varchar,
	telephone numeric(9) NOT NULL,
	historique_des_achats text,
	CONSTRAINT clients_pk PRIMARY KEY (id)
);
-- ddl-end --
COMMENT ON COLUMN public.clients.email IS E'le e-mail du client';
-- ddl-end --
COMMENT ON COLUMN public.clients.telephone IS E'numero de telephone du client';
-- ddl-end --
ALTER TABLE public.clients OWNER TO postgres;
-- ddl-end --

-- object: public.utilisateur | type: TABLE --
-- DROP TABLE IF EXISTS public.utilisateur CASCADE;
CREATE TABLE public.utilisateur (
	id serial,
	nom varchar NOT NULL,
	user_role smallint,
	mdp text NOT NULL

);
-- ddl-end --
COMMENT ON TABLE public.utilisateur IS E'Utilisateur princpal';
-- ddl-end --
COMMENT ON COLUMN public.utilisateur.user_role IS E'le role de l''utisateur';
-- ddl-end --
ALTER TABLE public.utilisateur OWNER TO postgres;
-- ddl-end --

-- object: public.ventes | type: TABLE --
-- DROP TABLE IF EXISTS public.ventes CASCADE;
CREATE TABLE public.ventes (
	id_vente bigserial NOT NULL,
	date_vente date NOT NULL,
	quantite integer NOT NULL,
	id_produits bigint,
	id_clients bigint,
	CONSTRAINT ventes_pk PRIMARY KEY (id_vente)
);
-- ddl-end --
ALTER TABLE public.ventes OWNER TO postgres;
-- ddl-end --

-- object: produits_fk | type: CONSTRAINT --
-- ALTER TABLE public.ventes DROP CONSTRAINT IF EXISTS produits_fk CASCADE;
ALTER TABLE public.ventes ADD CONSTRAINT produits_fk FOREIGN KEY (id_produits)
REFERENCES public.produits (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --

-- object: clients_fk | type: CONSTRAINT --
-- ALTER TABLE public.ventes DROP CONSTRAINT IF EXISTS clients_fk CASCADE;
ALTER TABLE public.ventes ADD CONSTRAINT clients_fk FOREIGN KEY (id_clients)
REFERENCES public.clients (id) MATCH FULL
ON DELETE SET NULL ON UPDATE CASCADE;
-- ddl-end --


