"use client"

import { useState, useEffect } from "react"
import { Download, Package } from "lucide-react"
import Image from "next/image"
import { db } from "@/lib/firebase"
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function AdminPanel() {
  const [pedidoActual, setPedidoActual] = useState([])
  const [pedidoActualId, setPedidoActualId] = useState(null)
  const [piezasAPedir, setPiezasAPedir] = useState({})
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imageErrors, setImageErrors] = useState({})

  useEffect(() => {
    cargarPedidoActual()
  }, [])

  const cargarPedidoActual = async () => {
    try {
      const pedidosRef = collection(db, "pedidos")
      const q = query(pedidosRef, where("estado", "==", "abierto"))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const pedidoDoc = querySnapshot.docs[0]
        setPedidoActualId(pedidoDoc.id)
        const items = pedidoDoc.data().items || []
        const groupedItems = items.reduce((acc, item) => {
          const existingItem = acc.find((i) => i.codigo === item.codigo)
          if (existingItem) {
            existingItem.repeticiones += 1
          } else {
            acc.push({ ...item, repeticiones: 1 })
          }
          return acc
        }, [])
        const sortedItems = groupedItems.sort((a, b) => {
          const codigoA = Number.parseInt(a.codigo)
          const codigoB = Number.parseInt(b.codigo)
          return codigoA - codigoB
        })
        setPedidoActual(sortedItems)
      }
    } catch (error) {
      console.error("Error al cargar pedido:", error)
      alert("Error al cargar pedido")
    }
  }

  const handlePiezasChange = (codigo, value) => {
    setPiezasAPedir((prev) => ({
      ...prev,
      [codigo]: Number.parseInt(value) || 0,
    }))
  }

  const calcularSubtotal = (item) => {
    const cantidad = piezasAPedir[item.codigo] || 0
    const precio = isNaN(item.precio) ? 0 : item.precio
    return cantidad * precio
  }

  const calcularTotal = () => {
    return pedidoActual.reduce((total, item) => {
      return total + calcularSubtotal(item)
    }, 0)
  }

  const handleImageError = (codigo) => {
    setImageErrors((prev) => ({
      ...prev,
      [codigo]: true,
    }))
  }

  const cerrarPedido = async () => {
    try {
      const pedidoFinal = pedidoActual.filter((item) => piezasAPedir[item.codigo] > 0)
      const articulosPedidos = pedidoFinal.map((item) => ({
        codigo: item.codigo,
        codigoAlterno: item.codigoAlterno,
        descripcion: item.descripcion,
        precio: isNaN(item.precio) ? 0 : item.precio,
        cantidadPedida: piezasAPedir[item.codigo],
      }))

      const pedidoRef = doc(db, "pedidos", pedidoActualId)
      await updateDoc(pedidoRef, {
        items: pedidoFinal,
        articulosPedidos: articulosPedidos,
        estado: "cerrado",
      })

      alert("El pedido se ha cerrado exitosamente y se han guardado los artículos pedidos.")
      setIsDialogOpen(true)
    } catch (error) {
      console.error("Error al cerrar pedido:", error)
      alert("No se pudo cerrar el pedido.")
    }
  }

  const generarCSV = () => {
    const pedidoFinal = pedidoActual.filter((item) => piezasAPedir[item.codigo] > 0)
    const pedidoSinDuplicados = pedidoFinal.reduce((acc, item) => {
      if (!acc.find((i) => i.codigo === item.codigo)) {
        acc.push(item)
      }
      return acc
    }, [])

    let csvContent = "data:text/csv;charset=utf-8,"
    csvContent += "Código,Código Alterno,Descripción,Precio,Piezas a Pedir,Subtotal\n"

    pedidoSinDuplicados.forEach((item) => {
      const subtotal = calcularSubtotal(item)
      const precio = isNaN(item.precio) ? 0 : item.precio
      csvContent += `${item.codigo},${item.codigoAlterno},"${item.descripcion}",${precio.toFixed(2)},${piezasAPedir[item.codigo]},${subtotal.toFixed(2)}\n`
    })

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "pedido.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="container mx-auto p-4 bg-gray-50 min-h-screen">
      <Card className="shadow-lg mb-8">
        <CardHeader className="bg-yellow-400">
          <CardTitle className="text-black text-2xl">Panel de Administración - Pedido Actual</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Imagen</TableHead>
                <TableHead>Código</TableHead>
                <TableHead>Código Alterno</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Mínimo</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Repeticiones</TableHead>
                <TableHead>Piezas a Pedir</TableHead>
                <TableHead>Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedidoActual.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" className="p-0">
                          {imageErrors[item.codigo] ? (
                            <div className="w-[50px] h-[50px] bg-gray-200 flex items-center justify-center rounded">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          ) : (
                            <Image
                              src={`https://www.truper.com/media/import/imagenes/${item.codigoAlterno.replace("/", "-")}.jpg`}
                              alt={item.descripcion}
                              width={50}
                              height={50}
                              className="object-contain cursor-pointer"
                              onError={() => handleImageError(item.codigo)}
                            />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="max-w-3xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle>{item.descripcion}</AlertDialogTitle>
                        </AlertDialogHeader>
                        {imageErrors[item.codigo] ? (
                          <div className="w-[500px] h-[500px] bg-gray-200 flex items-center justify-center rounded mx-auto">
                            <div className="text-center">
                              <Package className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                              <p className="text-gray-500">Imagen no disponible</p>
                            </div>
                          </div>
                        ) : (
                          <Image
                            src={`https://www.truper.com/media/import/imagenes/${item.codigoAlterno.replace("/", "-")}.jpg`}
                            alt={item.descripcion}
                            width={500}
                            height={500}
                            className="object-contain mx-auto"
                            onError={() => handleImageError(item.codigo)}
                          />
                        )}
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cerrar</AlertDialogCancel>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                  <TableCell>{item.codigo}</TableCell>
                  <TableCell>{item.codigoAlterno}</TableCell>
                  <TableCell>{item.descripcion}</TableCell>
                  <TableCell>{item.minimo}</TableCell>
                  <TableCell>${isNaN(item.precio) ? "0.00" : item.precio.toFixed(2)}</TableCell>
                  <TableCell>{item.repeticiones}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={piezasAPedir[item.codigo] || ""}
                      onChange={(e) => handlePiezasChange(item.codigo, e.target.value)}
                      className="w-20"
                    />
                  </TableCell>
                  <TableCell>${calcularSubtotal(item).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 flex justify-between items-center">
            <Button onClick={generarCSV} className="bg-blue-500 hover:bg-blue-600 text-white">
              <Download className="w-4 h-4 mr-2" />
              Generar CSV
            </Button>
            <p className="text-xl font-bold">Total: ${calcularTotal().toFixed(2)}</p>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={cerrarPedido} className="bg-green-500 hover:bg-green-600 text-white">
              Cerrar Pedido
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pedido Cerrado</DialogTitle>
            <DialogDescription>
              El pedido se ha cerrado exitosamente. ¿Desea generar un archivo CSV con el pedido?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setIsDialogOpen(false)} variant="outline">
              No, gracias
            </Button>
            <Button
              onClick={() => {
                generarCSV()
                setIsDialogOpen(false)
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              Sí, generar CSV
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
