"use client"

import { useState, useEffect } from "react"
import { Plus, Search, User, Package, ShoppingCart } from "lucide-react"
import Image from "next/image"
import { db } from "@/lib/firebase"
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const agentes = ["Dario", "Victor", "Emilio", "Alan"]

export default function SistemaPedidos() {
  const [codigo, setCodigo] = useState("")
  const [articuloActual, setArticuloActual] = useState(null)
  const [pedidoActual, setPedidoActual] = useState([])
  const [agenteSeleccionado, setAgenteSeleccionado] = useState("")
  const [pedidoActualId, setPedidoActualId] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [imageErrors, setImageErrors] = useState({})
  const itemsPerPage = 15

  const changePage = (page) => {
    setCurrentPage(page)
  }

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
        setPedidoActual(pedidoDoc.data().items || [])
      } else {
        const fecha = new Date()
        const pedidoId = fecha.toISOString().split("T")[0].replace(/-/g, "")
        const nuevoPedido = {
          id: pedidoId,
          fecha: fecha,
          items: [],
          estado: "abierto",
        }
        const docRef = await addDoc(collection(db, "pedidos"), nuevoPedido)
        setPedidoActualId(docRef.id)
      }
    } catch (error) {
      console.error("Error al cargar pedido:", error)
      alert("Error al cargar pedido")
    }
  }

  const buscarArticulo = async (e) => {
    e.preventDefault()
    try {
      console.log("Buscando artículo con código:", codigo)

      const articulosRef = collection(db, "articulos")
      const q = query(articulosRef, where("codigo", "==", codigo.toString()))
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        const articulo = querySnapshot.docs[0].data()
        console.log("Artículo encontrado:", articulo)
        setArticuloActual({ codigo, ...articulo })
      } else {
        const qNum = query(articulosRef, where("codigo", "==", Number.parseInt(codigo)))
        const querySnapshotNum = await getDocs(qNum)

        if (!querySnapshotNum.empty) {
          const articulo = querySnapshotNum.docs[0].data()
          console.log("Artículo encontrado (número):", articulo)
          setArticuloActual({ codigo, ...articulo })
        } else {
          console.log("No se encontró el artículo")
          alert("Artículo no encontrado")
        }
      }
    } catch (error) {
      console.error("Error al buscar artículo:", error)
      alert("Ocurrió un error al buscar el artículo.")
    }
  }

  const agregarAlPedido = async () => {
    if (articuloActual && agenteSeleccionado && pedidoActualId) {
      try {
        const nuevoItem = {
          ...articuloActual,
          empleado: agenteSeleccionado,
          fechaAgregado: new Date(),
        }

        const pedidoRef = doc(db, "pedidos", pedidoActualId)
        await updateDoc(pedidoRef, {
          items: [...pedidoActual, nuevoItem],
        })

        setPedidoActual([...pedidoActual, nuevoItem])
        setArticuloActual(null)
        setCodigo("")
      } catch (error) {
        console.error("Error al agregar al pedido:", error)
        alert("No se pudo agregar el artículo al pedido.")
      }
    } else if (!agenteSeleccionado) {
      console.log("No se ha seleccionado un agente")
    }
  }

  const handleImageError = (codigo) => {
    setImageErrors((prev) => ({
      ...prev,
      [codigo]: true,
    }))
  }

  return (
    <div className="container mx-auto p-4 bg-gray-50 min-h-screen">
      <div className="mb-8 text-center">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/photo_2024-10-18_11-35-55-GrI7tR9MB7lWYawCKae1QfT47DThZu.jpg"
          alt="MEGYS Ferretería Logo"
          width={200}
          height={67}
          className="mx-auto mb-4"
        />
        <h1 className="text-3xl font-bold text-gray-800">Sistema de Pedidos</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="shadow-lg">
          <CardHeader className="bg-yellow-400">
            <CardTitle className="flex items-center text-black">
              <Search className="w-5 h-5 mr-2" />
              Buscar Artículo
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={buscarArticulo} className="flex gap-2">
              <Input
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Código del artículo"
                className="flex-grow"
              />
              <Button type="submit" className="bg-yellow-400 text-black hover:bg-yellow-500">
                Buscar
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader className="bg-black text-white">
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Seleccionar Agente
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <Select onValueChange={setAgenteSeleccionado} value={agenteSeleccionado}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un agente" />
              </SelectTrigger>
              <SelectContent>
                {agentes.map((agente) => (
                  <SelectItem key={agente} value={agente}>
                    {agente}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg mb-8">
        <CardHeader className="bg-gray-200">
          <CardTitle className="flex items-center text-gray-800">
            <Package className="w-5 h-5 mr-2" />
            Artículos del Pedido
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {articuloActual && (
            <div className="mb-6 bg-yellow-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2 text-gray-800">Artículo Encontrado</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Imagen</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Código Alterno</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Medida</TableHead>
                    <TableHead>Mínimo</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" className="p-0">
                            {imageErrors[articuloActual.codigo] ? (
                              <div className="w-[80px] h-[80px] bg-gray-200 flex items-center justify-center rounded">
                                <Package className="w-8 h-8 text-gray-400" />
                              </div>
                            ) : (
                              <Image
                                src={`https://www.truper.com/media/import/imagenes/${articuloActual.codigoAlterno.replace("/", "-")}.jpg`}
                                alt={articuloActual.descripcion}
                                width={80}
                                height={80}
                                className="object-contain cursor-pointer"
                                onError={() => handleImageError(articuloActual.codigo)}
                              />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-3xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>{articuloActual.descripcion}</AlertDialogTitle>
                          </AlertDialogHeader>
                          {imageErrors[articuloActual.codigo] ? (
                            <div className="w-[500px] h-[500px] bg-gray-200 flex items-center justify-center rounded mx-auto">
                              <div className="text-center">
                                <Package className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                                <p className="text-gray-500">Imagen no disponible</p>
                              </div>
                            </div>
                          ) : (
                            <Image
                              src={`https://www.truper.com/media/import/imagenes/${articuloActual.codigoAlterno.replace("/", "-")}.jpg`}
                              alt={articuloActual.descripcion}
                              width={500}
                              height={500}
                              className="object-contain mx-auto"
                              onError={() => handleImageError(articuloActual.codigo)}
                            />
                          )}
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cerrar</AlertDialogCancel>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                    <TableCell>{articuloActual.codigo}</TableCell>
                    <TableCell>{articuloActual.codigoAlterno}</TableCell>
                    <TableCell>{articuloActual.descripcion}</TableCell>
                    <TableCell>{articuloActual.medida}</TableCell>
                    <TableCell>{articuloActual.minimo}</TableCell>
                    <TableCell>
                      <Button
                        onClick={agregarAlPedido}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white"
                        disabled={!agenteSeleccionado}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Agregar
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}

          {pedidoActual.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800">Artículos en el Pedido Actual</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Código Alterno</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Medida</TableHead>
                    <TableHead>Mínimo</TableHead>
                    <TableHead>Agente</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pedidoActual
                    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                    .map((item, index) => (
                      <TableRow key={index} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                        <TableCell>{item.codigo}</TableCell>
                        <TableCell>{item.codigoAlterno}</TableCell>
                        <TableCell>{item.descripcion}</TableCell>
                        <TableCell>{item.medida}</TableCell>
                        <TableCell>{item.minimo}</TableCell>
                        <TableCell>{item.empleado}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
              <div className="mt-4 flex justify-center">
                {Array.from({ length: Math.ceil(pedidoActual.length / itemsPerPage) }, (_, i) => (
                  <Button
                    key={i}
                    onClick={() => changePage(i + 1)}
                    className={`mx-1 ${
                      currentPage === i + 1 ? "bg-yellow-400 text-black" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {i + 1}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {pedidoActual.length === 0 && !articuloActual && (
            <div className="text-center text-gray-500 py-8">
              <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p>No hay artículos en el pedido actual. Busca y agrega artículos para comenzar.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
