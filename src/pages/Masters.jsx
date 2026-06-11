import { useState, useEffect } from 'react'
import MasterTable from '../components/MasterTable.jsx'
import { brands, warehouses, cylinderWeights, rolePermissions } from '../data/mockData.js'
import { brandResource, agencyResource, warehouseResource, outletResource, userResource, weightConfigResource, ROLE_LABELS } from '../api/keystone.js'

const crumb = (name) => <>Masters › {name}</>

export function Brands() {
  return (
    <MasterTable
      crumb={crumb('Brands')}
      title="Brand Master"
      subtitle="LPG brands and their standard weights"
      resource={brandResource}
      columns={[
        { key: 'name', label: 'Brand Name', type: 'strong', filterable: true },
        { key: 'standardWeight', label: 'Standard Weight (kg)' },
        { key: 'agencies', label: 'Agencies' },
        { key: 'status', label: 'Status', type: 'badge' },
      ]}
      formFields={[
        { key: 'name', label: 'Brand Name', required: true },
        { key: 'standardWeight', label: 'Standard Weight (kg)', type: 'number', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
      ]}
    />
  )
}

export function Agencies() {
  const [brandNames, setBrandNames] = useState([])
  useEffect(() => {
    brandResource.fetch()
      .then((bs) => setBrandNames(bs.map((b) => b.name)))
      .catch(() => {})
  }, [])
  return (
    <MasterTable
      crumb={crumb('Partner Agencies')}
      title="Partner Agency Master"
      subtitle="Agencies linked to each brand (multiple per brand supported)"
      resource={agencyResource}
      columns={[
        { key: 'name', label: 'Agency Name', type: 'strong', filterable: true },
        { key: 'brand', label: 'Brand' },
        { key: 'contact', label: 'Contact Person' },
        { key: 'phone', label: 'Phone', type: 'muted' },
        { key: 'status', label: 'Status', type: 'badge' },
      ]}
      formFields={[
        { key: 'name', label: 'Agency Name', required: true },
        { key: 'brand', label: 'Brand', type: 'select', options: brandNames, required: true },
        { key: 'contact', label: 'Contact Person' },
        { key: 'phone', label: 'Phone', type: 'tel', maxLength: 10, digits: 10, hint: 'Exactly 10 digits' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
      ]}
    />
  )
}

export function Warehouses() {
  return (
    <MasterTable
      crumb={crumb('Warehouses')}
      title="Warehouse Master"
      subtitle="Central and regional warehouses"
      resource={warehouseResource}
      columns={[
        { key: 'code', label: 'Code', type: 'mono' },
        { key: 'name', label: 'Warehouse Name', type: 'strong', filterable: true },
        { key: 'location', label: 'Location', filterable: true },
        { key: 'manager', label: 'Manager' },
        { key: 'outlets', label: 'Outlets' },
        { key: 'status', label: 'Status', type: 'badge' },
      ]}
      formFields={[
        { key: 'name', label: 'Warehouse Name', required: true },
        { key: 'code', label: 'Code', required: true },
        { key: 'location', label: 'Location' },
        { key: 'manager', label: 'Manager' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
      ]}
    />
  )
}

export function Outlets() {
  const [whNames, setWhNames] = useState([])
  useEffect(() => {
    warehouseResource.fetch()
      .then((ws) => setWhNames(ws.map((w) => w.name)))
      .catch(() => {})
  }, [])
  return (
    <MasterTable
      crumb={crumb('Outlets')}
      title="Outlet Master"
      subtitle="Retail outlets served by warehouses"
      resource={outletResource}
      columns={[
        { key: 'code', label: 'Code', type: 'mono' },
        { key: 'name', label: 'Outlet Name', type: 'strong', filterable: true },
        { key: 'warehouse', label: 'Parent Warehouse', type: 'muted' },
        { key: 'manager', label: 'Manager' },
        { key: 'phone', label: 'Phone', type: 'muted' },
        { key: 'status', label: 'Status', type: 'badge' },
      ]}
      formFields={[
        { key: 'name', label: 'Outlet Name', required: true },
        { key: 'code', label: 'Code', required: true },
        { key: 'warehouse', label: 'Parent Warehouse', type: 'select', options: whNames, required: true },
        { key: 'manager', label: 'Manager' },
        { key: 'phone', label: 'Phone', type: 'tel', maxLength: 10, digits: 10, hint: 'Exactly 10 digits' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
      ]}
    />
  )
}

export function CylinderWeights() {
  const [brandNames, setBrandNames] = useState([])
  useEffect(() => {
    brandResource.fetch()
      .then((bs) => setBrandNames(bs.map((b) => b.name)))
      .catch(() => {})
  }, [])
  return (
    <MasterTable
      crumb={crumb('Cylinder Weights')}
      title="Cylinder Weight Master"
      subtitle="Standard total, tare and default gas weights per brand (Gas = Total − Tare)"
      resource={weightConfigResource}
      columns={[
        { key: 'brand', label: 'Brand', type: 'strong', filterable: true },
        { key: 'totalWeight', label: 'Total Weight (kg)' },
        { key: 'tareWeight', label: 'Tare Weight (kg)' },
        { key: 'defaultGas', label: 'Default Gas (kg)' },
        { key: 'status', label: 'Status', type: 'badge' },
      ]}
      formFields={[
        { key: 'brand', label: 'Brand', type: 'select', options: brandNames, required: true },
        { key: 'totalWeight', label: 'Total Weight (kg)', type: 'number', required: true },
        { key: 'tareWeight', label: 'Tare Weight (kg)', type: 'number', required: true, hint: 'Gas weight is auto-calculated as Total − Tare' },
      ]}
    />
  )
}

export function RolePermissions() {
  return (
    <MasterTable
      crumb={crumb('Roles & Permissions')}
      title="Role & Permission Master"
      subtitle="Module-level access for each role (Masters, Operations, Reports, Users)"
      rows={rolePermissions}
      columns={[
        { key: 'role', label: 'Role', type: 'strong' },
        { key: 'masters', label: 'Masters', type: 'badge' },
        { key: 'operations', label: 'Operations', type: 'badge' },
        { key: 'reports', label: 'Reports', type: 'badge' },
        { key: 'users', label: 'Users', type: 'badge' },
        { key: 'status', label: 'Status', type: 'badge' },
      ]}
      formFields={[
        { key: 'role', label: 'Role Name', required: true },
        { key: 'masters', label: 'Masters Access', type: 'select', options: ['Full', 'View', 'None'] },
        { key: 'operations', label: 'Operations Access', type: 'select', options: ['Full', 'Approve', 'Limited', 'None'] },
        { key: 'reports', label: 'Reports Access', type: 'select', options: ['Full', 'View', 'Own', 'None'] },
        { key: 'users', label: 'Users Access', type: 'select', options: ['Full', 'None'] },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
      ]}
    />
  )
}

export function UsersPage() {
  return (
    <MasterTable
      crumb={crumb('Users & Roles')}
      title="User & Role Master"
      subtitle="System users with role-based access control"
      resource={userResource}
      columns={[
        { key: 'name', label: 'Name', type: 'strong', filterable: true },
        { key: 'username', label: 'Email', type: 'mono' },
        { key: 'role', label: 'Role', type: 'badge' },
        { key: 'phone', label: 'Phone', type: 'muted' },
        { key: 'status', label: 'Status', type: 'badge' },
      ]}
      formFields={[
        { key: 'name', label: 'Full Name', required: true },
        { key: 'username', label: 'Email', required: true },
        { key: 'password', label: 'Password (blank = keep)', type: 'password' },
        { key: 'role', label: 'Role', type: 'select', options: Object.values(ROLE_LABELS), required: true },
        { key: 'phone', label: 'Phone', type: 'tel', maxLength: 10, digits: 10, hint: 'Exactly 10 digits' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
      ]}
    />
  )
}
