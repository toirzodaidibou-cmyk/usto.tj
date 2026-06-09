import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from './schemas/category.schema';

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(@InjectModel(Category.name) private categoryModel: Model<Category>) {}

  async onModuleInit() {
    const count = await this.categoryModel.countDocuments();
    if (count === 0) {
      await this.seedCategories();
    }
  }

  async getAll() {
    return this.categoryModel.find().sort({ order: 1 }).exec();
  }

  private async seedCategories() {
    const initialCategories = [
      { categoryId: 'mechanic', nameTg: 'Механик', nameRu: 'Механик', nameEn: 'Mechanic', descTg: 'Таъмир ва ташхиси мошинҳо', descRu: 'Ремонт и диагностика автомобилей', descEn: 'Car repair and diagnostics', icon: 'Wrench', order: 1 },
      { categoryId: 'electrician', nameTg: 'Электрик', nameRu: 'Электрик', nameEn: 'Electrician', descTg: 'Корҳои барқии хона ва офис', descRu: 'Электромонтажные работы любой сложности', descEn: 'Electrical works for home and office', icon: 'Zap', order: 2 },
      { categoryId: 'plumber', nameTg: 'Сантехник', nameRu: 'Сантехник', nameEn: 'Plumber', descTg: 'Таъмири қубурҳои об ва ҳаммом', descRu: 'Ремонт труб, сантехники и ванн', descEn: 'Water pipe and bathroom repairs', icon: 'Droplets', order: 3 },
      { categoryId: 'ac', nameTg: 'Кондитсионер', nameRu: 'Кондиционеры', nameEn: 'AC Service', descTg: 'Насб ва таъмири кондитсионерҳо', descRu: 'Установка и ремонт кондиционеров', descEn: 'Installation and repair of AC units', icon: 'Snowflake', order: 4 },
      { categoryId: 'builder', nameTg: 'Сохтмончӣ', nameRu: 'Строитель', nameEn: 'Builder', descTg: 'Сохтмон ва таъмири куллии бино', descRu: 'Ремонт квартир и строительство домов', descEn: 'Construction and house renovation', icon: 'Hammer', order: 5 },
      { categoryId: 'furniture', nameTg: 'Мебелсоз', nameRu: 'Мебельщик', nameEn: 'Furniture Maker', descTg: 'Таъмир ва сохтани мебелҳои нав', descRu: 'Ремонт и изготовление мебели на заказ', descEn: 'Repairing and crafting furniture', icon: 'Sofa', order: 6 },
      { categoryId: 'appliance', nameTg: 'Техникаи маишӣ', nameRu: 'Бытовая техника', nameEn: 'Appliance Repair', descTg: 'Нигоҳдории техникӣ ва ивази қисмҳо', descRu: 'Ремонт крупной бытовой техники', descEn: 'Maintenance and appliance service', icon: 'Settings', order: 7 },
      { categoryId: 'tow', nameTg: 'Эвакуатор', nameRu: 'Эвакуатор', nameEn: 'Towing Service', descTg: 'Ёрии шабонарӯзии техникӣ дар роҳ', descRu: 'Круглосуточная автопомощь на дорогах', descEn: '24/7 towing and roadside assistance', icon: 'Truck', order: 8 },
    ];
    await this.categoryModel.insertMany(initialCategories);
    console.log('[CategoriesService] Seeded categories');
  }
}
