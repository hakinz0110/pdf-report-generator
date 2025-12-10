'use client'
import { useState } from 'react'
import { Upload, FileText, Download, Table, Loader2 } from 'lucide-react'

const sampleData = [
  { name: 'Product A', sales: 1200, revenue: 24000, growth: '12%' },
  { name: 'Product B', sales: 850, revenue: 17000, growth: '8%' },
  { name: 'Product C', sales: 2100, revenue: 42000, growth: '25%' },
  { name: 'Product D', sales: 650, revenue: 13000, growth: '-3%' },
  { name: 'Product E', sales: 1800, revenue: 36000, growth: '18%' },
]

export default function Home() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [previewData, setPreviewData] = useState(sampleData)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      // Parse file for preview
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          if (selectedFile.name.endsWith('.json')) {
            setPreviewData(JSON.parse(event.target.result))
          } else if (selectedFile.name.endsWith('.csv')) {
            const lines = event.target.result.split('\n')
            const headers = lines[0].split(',').map(h => h.trim())
            const data = lines.slice(1).filter(l => l.trim()).map(line => {
              const values = line.split(',')
              return headers.reduce((obj, h, i) => ({ ...obj, [h]: values[i]?.trim() }), {})
            })
            setPreviewData(data)
          }
        } catch (err) {
          console.error('Parse error:', err)
        }
      }
      reader.readAsText(selectedFile)
    }
  }

  const generateReport = async () => {
    setLoading(true)
    // Simulate PDF generation (in real app, call backend)
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Create a simple PDF-like blob for demo
    const content = `PDF Report\n\nGenerated: ${new Date().toLocaleDateString()}\n\n${JSON.stringify(previewData, null, 2)}`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'report.txt'
    a.click()
    URL.revokeObjectURL(url)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FileText className="text-white" size={40} />
            <h1 className="text-4xl font-bold text-white">PDF Report Generator</h1>
          </div>
          <p className="text-white/80">Upload your data and generate beautiful PDF reports</p>
        </div>

        {/* Upload Card */}
        <div className="bg-white rounded-2xl p-8 shadow-xl mb-8">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-500 transition">
            <input type="file" accept=".csv,.json" onChange={handleFileChange} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-lg font-medium text-gray-700">
                {file ? file.name : 'Drop your CSV or JSON file here'}
              </p>
              <p className="text-sm text-gray-500 mt-2">or click to browse</p>
            </label>
          </div>

          <button
            onClick={generateReport}
            disabled={loading}
            className="w-full mt-6 py-4 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="animate-spin" size={20} /> Generating...</>
            ) : (
              <><Download size={20} /> Generate PDF Report</>
            )}
          </button>
        </div>

        {/* Preview */}
        <div className="bg-white rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <Table className="text-indigo-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Data Preview</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-indigo-50">
                  {previewData[0] && Object.keys(previewData[0]).map(key => (
                    <th key={key} className="px-4 py-3 text-left text-sm font-semibold text-indigo-900 capitalize">{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewData.map((row, i) => (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    {Object.values(row).map((val, j) => (
                      <td key={j} className="px-4 py-3 text-sm text-gray-700">{String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
