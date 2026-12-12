

export default function Footer(){
    return <>
        <footer className="bg-[#0B1020] text-white py-4">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between">
                    <p className="text-sm text-gray-400">&copy; 2026 Stubly. All rights reserved.</p>
                    <div className="flex space-x-4 mt-2 md:mt-0">
                        <a href="/privacy" className="text-sm text-gray-400 hover:text-white transition">Privacy Policy</a>
                        <a href="/terms" className="text-sm text-gray-400 hover:text-white transition">Terms of Service</a>
                    </div>
                </div>
            </div>
        </footer>
    </>
}