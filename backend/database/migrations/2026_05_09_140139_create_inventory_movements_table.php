<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateInventoryMovementsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
{
    Schema::create('inventory_movements', function (Blueprint $table) {
        $table->id();
        $table->foreignId('product_variant_id')->constrained()->onDelete('cascade');
        $table->string('action');
        $table->string('reason')->nullable();
        $table->integer('quantity');
        $table->integer('old_stock');
        $table->integer('new_stock');
        $table->text('note')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('inventory_movements');
    }
}
