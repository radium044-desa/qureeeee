// Simple localStorage-based storage system

export class SimpleStorage {
  private getKey(key: string): string {
    return `qure_${key}`
  }

  save(key: string, data: any): void {
    try {
      localStorage.setItem(this.getKey(key), JSON.stringify(data))
    } catch (error) {
      console.error(`Failed to save ${key}:`, error)
    }
  }

  load(key: string): any {
    try {
      const data = localStorage.getItem(this.getKey(key))
      return data ? JSON.parse(data) : null
    } catch (error) {
      console.error(`Failed to load ${key}:`, error)
      return null
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(this.getKey(key))
    } catch (error) {
      console.error(`Failed to remove ${key}:`, error)
    }
  }

  exportData(): any {
    const data: any = {}
    const keys = ["appointments", "medications", "allergies", "chatSessions", "symptomHistory"]

    keys.forEach((key) => {
      data[key] = this.load(key) || []
    })

    data.exportDate = new Date().toISOString()
    return data
  }

  importData(data: any): void {
    Object.keys(data).forEach((key) => {
      if (key !== "exportDate") {
        this.save(key, data[key])
      }
    })
  }
}

export const storage = new SimpleStorage()
