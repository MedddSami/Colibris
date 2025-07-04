"use client"

import { useState, useEffect } from "react"
import { Table, Form, Button, Modal, Input, message } from "antd"
import { EditOutlined } from "@ant-design/icons"
import "./ChiffreManagement.css"

// Import des vraies images de votre projet
import PickupIcon from "../../../assets/images/pickups.png"
import QuantityIcon from "../../../assets/images/qtés.png"
import HouseIcon from "../../../assets/images/ménages.png"
import EnterpriseIcon from "../../../assets/images/entreprises.png"
import RecycleIcon from "../../../assets/images/taux.png"

const ChiffreManagement = () => {
    const [chiffres, setChiffres] = useState([])
    const [loading, setLoading] = useState(false)
    const [isModalVisible, setIsModalVisible] = useState(false)
    const [currentChiffre, setCurrentChiffre] = useState(null)
    const [form] = Form.useForm()

    // Icônes statiques avec les vraies images
    const staticIcons = {
        1: { icon: PickupIcon, name: "pickups.png" },
        2: { icon: QuantityIcon, name: "qtés.png" },
        3: { icon: HouseIcon, name: "ménages.png" },
        4: { icon: EnterpriseIcon, name: "entreprises.png" },
        5: { icon: RecycleIcon, name: "taux.png" },
    }

    // Simuler le chargement des données depuis une API
    useEffect(() => {
        fetchChiffres()
    }, [])

    const fetchChiffres = async () => {
        setLoading(true)
        try {
            // Remplacer par votre appel API réel
            // const response = await fetch('/api/chiffres');
            // const data = await response.json();

            // Données simulées avec les vraies valeurs de votre composant Statistics
            const data = [
                {
                    id: 1,
                    valeur: "21,000",
                    label: "Pickups",
                    icon: PickupIcon,
                    iconName: "pickups.png",
                    numericValue: 21000,
                },
                {
                    id: 2,
                    valeur: "380 T",
                    label: "Quantités",
                    icon: QuantityIcon,
                    iconName: "qtés.png",
                    numericValue: 380,
                    suffix: " T",
                },
                {
                    id: 3,
                    valeur: "3,000",
                    label: "Ménages",
                    icon: HouseIcon,
                    iconName: "ménages.png",
                    numericValue: 3000,
                },
                {
                    id: 4,
                    valeur: "34",
                    label: "Entreprises",
                    icon: EnterpriseIcon,
                    iconName: "entreprises.png",
                    numericValue: 34,
                },
                {
                    id: 5,
                    valeur: "70%",
                    label: "Taux de recyclage",
                    icon: RecycleIcon,
                    iconName: "taux.png",
                    numericValue: 70,
                    suffix: "%",
                },
            ]

            setChiffres(data)
        } catch (error) {
            console.error("Erreur lors du chargement des chiffres:", error)
            message.error("Impossible de charger les données")
        } finally {
            setLoading(false)
        }
    }

    const showModal = (record = null) => {
        setCurrentChiffre(record)
        if (record) {
            // Extraire la valeur numérique pour l'édition
            const numericValue = record.numericValue || Number.parseInt(record.valeur.replace(/[^\d]/g, ""))
            form.setFieldsValue({
                valeur: numericValue.toString(),
                label: record.label,
            })
        } else {
            form.resetFields()
        }
        setIsModalVisible(true)
    }

    const handleCancel = () => {
        setIsModalVisible(false)
        form.resetFields()
    }

    const formatValue = (numericValue, suffix = "") => {
        // Formater la valeur avec des virgules pour les milliers
        const formatted = numericValue.toLocaleString("fr-FR")
        return formatted + suffix
    }

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields()
            const numericValue = Number.parseInt(values.valeur)

            if (currentChiffre) {
                // Déterminer le suffixe basé sur l'ID
                let suffix = ""
                if (currentChiffre.id === 2) suffix = " T"
                if (currentChiffre.id === 5) suffix = "%"

                const updatedChiffre = {
                    ...currentChiffre,
                    valeur: formatValue(numericValue, suffix),
                    label: values.label,
                    numericValue: numericValue,
                    suffix: suffix,
                }

                // Remplacer par votre appel API réel
                // await fetch(`/api/chiffres/${currentChiffre.id}`, {
                //   method: 'PUT',
                //   headers: { 'Content-Type': 'application/json' },
                //   body: JSON.stringify({ valeur: numericValue, label: values.label }),
                // });

                setChiffres(chiffres.map((item) => (item.id === currentChiffre.id ? updatedChiffre : item)))
                message.success("Chiffre mis à jour avec succès")
            }

            setIsModalVisible(false)
            form.resetFields()
        } catch (error) {
            console.error("Erreur lors de la soumission:", error)
        }
    }

    const columns = [
        {
            title: "Icône",
            dataIndex: "icon",
            key: "icon",
            width: 100,
            render: (icon, record) => (
                <div className="icon-display">
                    <img src={icon || "/placeholder.svg"} alt={record.label} />
                </div>
            ),
        },
        {
            title: "Valeur",
            dataIndex: "valeur",
            key: "valeur",
        },
        {
            title: "Label",
            dataIndex: "label",
            key: "label",
        },
        {
            title: "Actions",
            key: "actions",
            width: 80,
            render: (_, record) => (
                <div className="action-buttons">
                    <Button type="primary" icon={<EditOutlined />} onClick={() => showModal(record)} />
                </div>
            ),
        },
    ]

    return (
        <div className="chiffre-management-container">
            <div className="chiffre-management-header">
                <h1>Gestion des Chiffres Clés</h1>
            </div>

            <Table
                columns={columns}
                dataSource={chiffres}
                rowKey="id"
                loading={loading}
                pagination={false}
                className="chiffres-table"
            />

            <Modal
                title="Modifier un chiffre"
                open={isModalVisible}
                onCancel={handleCancel}
                footer={[
                    <Button key="cancel" onClick={handleCancel}>
                        Annuler
                    </Button>,
                    <Button key="submit" type="primary" onClick={handleSubmit}>
                        Mettre à jour
                    </Button>,
                ]}
            >
                <Form form={form} layout="vertical" name="chiffre_form">
                    <Form.Item
                        name="valeur"
                        label="Valeur (nombre uniquement)"
                        rules={[
                            { required: true, message: "Veuillez entrer la valeur" },
                            { pattern: /^\d+$/, message: "Veuillez entrer uniquement des chiffres" },
                        ]}
                    >
                        <Input placeholder="Ex: 21000" />
                    </Form.Item>

                    <Form.Item name="label" label="Label" rules={[{ required: true, message: "Veuillez entrer le label" }]}>
                        <Input placeholder="Ex: Pickups" />
                    </Form.Item>

                    {currentChiffre && (
                        <div className="format-info">
                            <p>
                                <strong>Format d'affichage :</strong>
                            </p>
                            <ul>
                                <li>La valeur sera automatiquement formatée avec des virgules</li>
                                {currentChiffre.id === 2 && <li>Le suffixe " T" sera ajouté automatiquement</li>}
                                {currentChiffre.id === 5 && <li>Le suffixe "%" sera ajouté automatiquement</li>}
                            </ul>
                        </div>
                    )}
                </Form>

                {currentChiffre && (
                    <div className="current-icon-display">
                        <label>Icône :</label>
                        <div className="icon-preview-modal">
                            <img src={currentChiffre.icon || "/placeholder.svg"} alt="Icône actuelle" />
                            <span>{currentChiffre.iconName}</span>
                        </div>
                    </div>
                )}
            </Modal>

            <div className="chiffre-preview">
                <h2>Aperçu</h2>
                <div className="colibris-en-chiffres">
                    <h1>Colibris en chiffres</h1>
                    <div className="chiffres-grid">
                        {chiffres.map((chiffre) => (
                            <div key={chiffre.id} className="chiffre-item">
                                <div className="chiffre-value">{chiffre.valeur}</div>
                                <div className="chiffre-icon">
                                    <img src={chiffre.icon || "/placeholder.svg"} alt={chiffre.label} />
                                </div>
                                <div className="chiffre-label">{chiffre.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChiffreManagement