import Link from 'next/link'

export function Nav() {
  return (
    <nav className="bg-yellow-400 text-black p-4">
      <div className="container mx-auto flex justify-between items-center">
        <ul className="flex space-x-4">
          <li>
            <Link href="/" className="hover:text-gray-300">
              Sistema de Pedidos
            </Link>
          </li>
        </ul>
        <Link href="/admin" className="hover:text-gray-300">
          Panel de Administración
        </Link>
      </div>
    </nav>
  )
}

